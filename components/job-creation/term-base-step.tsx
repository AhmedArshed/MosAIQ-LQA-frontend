"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Upload, FileText, X, Save, Database } from "lucide-react"
import { uploadTermBase, TermBaseUploadPayload, getTermBases, TermBase, updateTermBaseTerms } from "@/services/jobService"
import { createTermBaseTemplate } from "@/services/projectService"
import { useToast } from "@/hooks/use-toast"
import Papa from "papaparse"
import * as XLSX from "xlsx"
// import './term-base-step.css'; // Add this import for custom slider styles

function readHeaders(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const ext = file.name.toLowerCase();
    const reader = new FileReader();

    if (ext.endsWith(".csv") || ext.endsWith(".tsv")) {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const delimiter = ext.endsWith(".tsv") ? "\t" : ",";
        Papa.parse(text, {
          delimiter,
          preview: 1,
          complete: (results: any) => {
            resolve(results.data[0] as string[]);
          },
          error: (err: any) => reject(err),
        });
      };
      reader.readAsText(file);
    } else if (ext.endsWith(".xlsx")) {
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const headers = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })[0] as string[];
        resolve(headers);
      };
      reader.readAsArrayBuffer(file);
    } else {
      resolve([]); // Not a tabular file
    }
  });
}


interface TermBaseStepProps {
  data: {
    isActive: boolean
    file: File | null
    sourceHeader: string
    targetHeader: string
    headers: string[]
    selectedTemplate: string
    selectedTermBase?: string
    cutoffLength: number // new field
    fuzzyLength: number // new field
    uploadedFileId?: string | number
    customName?: string
  }
  onChange: (data: any) => void
  jobId: number // <-- add jobId prop
  projectId?: number // Optional, if needed for template saving
  project: {
    id: number
    project_name: string
    client: {
      id: number
      user_info: {
        id: number
        email: string
        first_name: string
        last_name: string
      }
      industry: string
    }
    source_languages: Array<{ id: number; name: string; code: string }>
    target_languages: Array<{ id: number; name: string; code: string }>
  }
}


// Mock saved term base templates
const mockTermBaseTemplates = [
  {
    id: "1",
    name: "Medical Terminology",
    description: "Comprehensive medical and pharmaceutical terms",
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Legal Terms",
    description: "Legal and contract terminology database",
    createdAt: "2024-01-10",
  },
  {
    id: "3",
    name: "Technical IT",
    description: "Software and IT technical terminology",
    createdAt: "2024-01-05",
  },
]

export function TermBaseStep({ data, onChange, jobId, projectId, project }: TermBaseStepProps) {
  console.log('TermBaseStep rendered with project:', project);
  console.log('TermBaseStep data state:', { 
    hasFile: !!data.file, 
    fileName: data.file?.name, 
    headersLength: data.headers?.length,
    isActive: data.isActive 
  });
  
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [templateName, setTemplateName] = useState("")
  const [availableTermBases, setAvailableTermBases] = useState<TermBase[]>([])
  const [loadingTermBases, setLoadingTermBases] = useState(false)
  const [templateDescription, setTemplateDescription] = useState("")
  const [savedTemplates, setSavedTemplates] = useState(mockTermBaseTemplates)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadedFileId, setUploadedFileId] = useState<string | number | undefined>(undefined)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [templateSaving, setTemplateSaving] = useState(false)
  const [templateSaveError, setTemplateSaveError] = useState<string | null>(null)
  const [templateSaveSuccess, setTemplateSaveSuccess] = useState(false)
  const [termBaseId, setTermBaseId] = useState<number | null>(null)
  const { toast } = useToast()

  // Get the first source and target language from the project
  const sourceLanguage = project?.source_languages?.[0]
  const targetLanguage = project?.target_languages?.[0]
  const clientId = project?.client

  useEffect(() => {
    // For now, use mock templates since the API function is not available
    setSavedTemplates(mockTermBaseTemplates)
  }, [projectId])

  // Fetch available term bases
  const fetchAvailableTermBases = async () => {
    if (!project || !sourceLanguage || !targetLanguage) return
    
    console.log('Fetching term bases with params:', {
      clientId: typeof project.client === 'object' ? project.client.id : project.client,
      sourceLanguageId: sourceLanguage.id,
      targetLanguageId: targetLanguage.id
    });
    
    setLoadingTermBases(true)
    try {
      const clientId = typeof project.client === 'object' ? project.client.id : project.client
      const response = await getTermBases({
        client_id: clientId,
        source_language_id: sourceLanguage.id,
        target_language_id: targetLanguage.id,
        include_data: false
      })
      console.log('Term bases API response:', response);
      // Fix: Use the correct response structure
      setAvailableTermBases(response.available_term_bases || [])
    } catch (error) {
      console.error('Failed to fetch term bases:', error)
      toast({
        title: "Error",
        description: "Failed to load available term bases",
        variant: "destructive"
      })
    } finally {
      setLoadingTermBases(false)
    }
  }

  useEffect(() => {
    fetchAvailableTermBases()
  }, [project, sourceLanguage, targetLanguage])

  // Default values for new fields if not present
  const cutoffLength = typeof data.cutoffLength === 'number' ? data.cutoffLength : 0;
  const fuzzyLength = typeof data.fuzzyLength === 'number' ? data.fuzzyLength : 0;

  const handleFileSelect = async (file: File) => {
    console.log('handleFileSelect called with file:', file.name, file.size);
    
    // Immediately set the file so UI shows it
    onChange({
      ...data,
      file,
      headers: [],
      sourceHeader: "",
      targetHeader: "",
    })
    
    setUploading(true)
    setUploadError(null)

    try {
      // Validate required parameters
      console.log('Validating project data:', {
        project: !!project,
        client: !!project?.client,
        sourceLanguage: !!sourceLanguage,
        targetLanguage: !!targetLanguage,
        clientId: project?.client,
        clientIdValue: typeof project?.client === 'object' ? project?.client?.id : project?.client,
        sourceLangId: sourceLanguage?.id,
        targetLangId: targetLanguage?.id
      });
      
      if (!project || !project.client) {
        throw new Error("Project or client information is not available")
      }
      
      if (!sourceLanguage || !sourceLanguage.id) {
        throw new Error("Source language information is not available")
      }
      
      if (!targetLanguage || !targetLanguage.id) {
        throw new Error("Target language information is not available")
      }

      // Read headers for column mapping
      let headers: string[] = []
      if (/\.(csv|tsv|xlsx)$/i.test(file.name)) {
        headers = await readHeaders(file)
      }

      // Upload file to server using the proper API
      console.log('Creating upload payload with values:', {
        client_id: project.client,
        client_id_value: typeof project.client === 'object' ? project.client.id : project.client,
        source_language_id: sourceLanguage.id,
        target_language_id: targetLanguage.id,
        custom_name: data.customName
      });
      
      const uploadPayload: TermBaseUploadPayload = {
        file,
        client_id: typeof project.client === 'object' ? project.client.id : project.client,
        source_language_id: sourceLanguage.id,
        target_language_id: targetLanguage.id,
        custom_name: data.customName
      }
      
      console.log('About to call uploadTermBase API...');
      const uploadRes = await uploadTermBase(uploadPayload)
      console.log('uploadTermBase API response:', uploadRes);
      
      // Try different possible response structures for the file ID
      const uploadedFileId = uploadRes?.data?.id || 
                           uploadRes?.id || 
                           uploadRes?.term_base_id ||
                           uploadRes?.file_id ||
                           null

      console.log('Extracted file ID:', uploadedFileId);

      // Don't throw error if no file ID - just log it and continue
      if (!uploadedFileId) {
        console.warn('No file ID found in response, but upload may have succeeded');
      }

      toast({
        title: "Success",
        description: "Term base uploaded successfully",
      })

      // Refresh available term bases
      await fetchAvailableTermBases()

      // Update form data with uploaded file info
      onChange({
        ...data,
        file,
        headers: headers || [],
        sourceHeader: "",
        targetHeader: "",
        uploadedFileId: uploadedFileId,
      })
    } catch (err: any) {
      console.error('File upload error:', err)
      const errorMessage = err?.message || "Failed to upload file. Please try again."
      setUploadError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setUploadedFileId(undefined)
    onChange({
      ...data,
      file: null,
      headers: [],
      sourceHeader: "",
      targetHeader: "",
      uploadedFileId: undefined,
    })
  }

  const handleSelectTemplate = (templateId: string) => {
    const template = savedTemplates.find((t) => t.id === templateId)
    if (template) {
      // Option 2: User selects a template, auto-fill config fields if available
      onChange({
        ...data,
        selectedTemplate: templateId,
        // If template has config fields, fill them here. Example:
        // sourceHeader: template.sourceHeader || data.sourceHeader,
        // targetHeader: template.targetHeader || data.targetHeader,
        // cutoffLength: template.cutoffLength ?? data.cutoffLength,
        // fuzzyLength: template.fuzzyLength ?? data.fuzzyLength,
      })
    }
  }

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || !data.file || !data.sourceHeader || !data.targetHeader) return
    
    // If upload is still in progress, show message to wait
    if (uploading) {
      toast({
        title: "Please Wait",
        description: "Please wait for the upload to complete before saving template.",
        variant: "destructive"
      })
      return
    }
    
    // If upload hasn't completed yet, show message
    if (!data.uploadedFileId) {
      toast({
        title: "Upload Required",
        description: "Please wait for the file upload to complete before saving template.",
        variant: "destructive"
      })
      return
    }
    
    setTemplateSaving(true)
    setTemplateSaveError(null)
    setTemplateSaveSuccess(false)
    try {
      const payload = {
        term_base_id: Number(data.uploadedFileId),
        src_header: data.sourceHeader,
        trg_header: data.targetHeader,
        is_saved: true
      }
      
      console.log('Saving template with payload:', payload);
      await updateTermBaseTerms(payload)
      
      setTemplateSaveSuccess(true)
      setSavedTemplates([{ id: Date.now().toString(), name: templateName, description: templateDescription, createdAt: new Date().toISOString().split("T")[0] }, ...savedTemplates])
      setTemplateName("")
      setTemplateDescription("")
      setShowSaveDialog(false)
      
      toast({
        title: "Success",
        description: "Template saved successfully!",
      })
    } catch (err) {
      console.error('Failed to save template:', err)
      setTemplateSaveError("Failed to save template. Please try again.")
      toast({
        title: "Error",
        description: "Failed to save template. Please try again.",
        variant: "destructive"
      })
    } finally {
      setTemplateSaving(false)
    }
  }

  const handleDeleteTemplate = (templateId: string) => {
    setSavedTemplates(savedTemplates.filter((t) => t.id !== templateId))
    if (data.selectedTemplate === templateId) {
      onChange({
        ...data,
        selectedTemplate: "",
      })
    }
  }

  const handleSaveTermBase = async () => {
    setSaving(true)
    setSaveError(null)
    setSaveSuccess(false)
    try {
      // Validate required fields
      if (!data.uploadedFileId || !data.sourceHeader || !data.targetHeader) {
        setSaveError("Please upload a file and select both source and target headers.")
        setSaving(false)
        return
      }
      // No API call here - will be handled in final submission
      setSaveSuccess(true)
    } catch (err) {
      setSaveError("Failed to save term base config. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Term Base Configuration */}
      <Card className="rounded-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Term Base Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Active/Inactive Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Enable Term Base</Label>
              <p className="text-xs text-gray-500 mt-1">Use terminology database for enhanced translation accuracy</p>
            </div>
            <Switch checked={data.isActive} onCheckedChange={(checked) => onChange({ ...data, isActive: checked })} />
          </div>

                        {/* Project Data Validation - Only shown when term base is active */}
              {data.isActive && (
                <>
                  {(!project || !project.client || !sourceLanguage || !targetLanguage) && (
                    <div className="border-t pt-4">
                      <div className="bg-yellow-50 border border-yellow-400 text-yellow-700 px-4 py-3 rounded text-sm">
                        <strong>Warning:</strong> Project information is incomplete. Please ensure the project has client information and both source and target languages configured.
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Available Term Bases Section - Only visible when term base is active */}
              {data.isActive && (
                <div className="border-t pt-4">
                  <Label className="text-sm font-medium">Select Existing Glossary (Optional)</Label>
                {loadingTermBases ? (
                  <div className="mt-1 h-8 rounded-md border border-gray-300 bg-gray-50 flex items-center px-3">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083] mr-2"></div>
                    <span className="text-sm text-gray-500">Loading term bases...</span>
                  </div>
                ) : availableTermBases.length > 0 ? (
                  <Select value={data.selectedTermBase || ""} onValueChange={(value) => {
                    console.log('Selected term base:', value);
                    
                    // Handle clear selection
                    if (value === "clear") {
                      onChange({ ...data, selectedTermBase: "" });
                      return;
                    }
                    
                    onChange({ ...data, selectedTermBase: value });
                    
                    // If a term base is selected, you can optionally fetch its data
                    if (value) {
                      const selectedTermBase = availableTermBases.find(tb => tb.id.toString() === value);
                      if (selectedTermBase) {
                        console.log('Selected term base details:', selectedTermBase);
                        // You can add logic here to populate fields based on the selected term base
                      }
                    }
                  }}>
                    <SelectTrigger className="mt-1 h-10 rounded-md">
                      <SelectValue placeholder="Choose an existing term base" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clear">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-500">-- Clear Selection --</span>
                          <span className="text-xs text-gray-400">Upload a new glossary file</span>
                        </div>
                      </SelectItem>
                                              {availableTermBases.map((termBase) => (
                          <SelectItem key={termBase.id} value={termBase.id.toString()}>
                            <div className="flex flex-col">
                              <span className="font-medium">{termBase.name}</span>
                              <span className="text-xs text-gray-500">
                                Created: {new Date(termBase.created_at).toLocaleDateString()} by {termBase.created_by}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="mt-1 p-3 border border-gray-300 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-500">No glossaries available for this language pair</p>
                    <p className="text-xs text-gray-400 mt-1">Upload a glossary file to get started</p>
                  </div>
                )}
              </div>
              )}

              {/* File Upload - Only visible when term base is active */}
              {data.isActive && (
              <div>
                <Label className="text-sm font-medium mb-2 block">Upload Glossary File *</Label>
              {!data.file ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900 mb-1">
                    Drop your Excel file here, or{" "}
                    <label className="text-[#35b083] cursor-pointer hover:underline">
                      browse
                      <input
                        type="file"
                        className="hidden"
                        accept=".xlsx,.csv,.tsv"
                        onChange={(e) => {
                          console.log('File input onChange triggered:', e.target.files);
                          if (e.target.files?.[0]) {
                            handleFileSelect(e.target.files[0]);
                          }
                        }}
                        disabled={uploading}
                      />
                    </label>
                  </p>
                  <p className="text-xs text-gray-500">Supports Excel (.xlsx), CSV, and TSV files</p>
                  {uploading && (
                    <div className="mt-4">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083]"></div>
                        <span className="text-sm text-gray-600">Uploading glossary...</span>
                      </div>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-[#35b083] h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="border rounded-lg p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#35b083]" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{data.file.name}</p>
                        <p className="text-xs text-gray-500">{(data.file.size / 1024 / 1024).toFixed(2)} MB</p>
                        {uploading && (
                          <div className="flex items-center gap-1 mt-1">
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#35b083]"></div>
                            <p className="text-xs text-blue-600">Uploading...</p>
                          </div>
                        )}
                        {uploadedFileId && !uploading && (
                          <p className="text-xs text-green-600">✓ Uploaded (ID: {uploadedFileId})</p>
                        )}
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={removeFile} 
                      className="h-5 w-5 rounded-md"
                      disabled={uploading}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
              )}

              {/* Column Mapping - Show when file is uploaded and term base is active */}
              {data.isActive && data.file && (
                <div className="space-y-3 border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900">Column Mapping</h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-medium">Source Column *</Label>
                      {data.headers.length > 0 ? (
                        <Select
                          value={data.sourceHeader}
                          onValueChange={(value) => onChange({ ...data, sourceHeader: value })}
                        >
                          <SelectTrigger className="mt-1 h-10 rounded-md">
                            <SelectValue placeholder="Select source column" />
                          </SelectTrigger>
                          <SelectContent>
                            {data.headers.map((header) => (
                              <SelectItem key={header} value={header}>
                                {header}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="mt-1 h-8 rounded-md border border-gray-300 bg-gray-50 flex items-center px-3">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083] mr-2"></div>
                          <span className="text-sm text-gray-500">Loading columns...</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Target Column *</Label>
                      {data.headers.length > 0 ? (
                        <Select
                          value={data.targetHeader}
                          onValueChange={(value) => onChange({ ...data, targetHeader: value })}
                        >
                          <SelectTrigger className="mt-1 h-10 rounded-md">
                            <SelectValue placeholder="Select target column" />
                          </SelectTrigger>
                          <SelectContent>
                            {data.headers.map((header) => (
                              <SelectItem key={header} value={header}>
                                {header}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="mt-1 h-8 rounded-md border border-gray-300 bg-gray-50 flex items-center px-3">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083] mr-2"></div>
                          <span className="text-sm text-gray-500">Loading columns...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Save Template Button */}
                  <div className="pt-2">
                    <Button
                      className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md text-xs"
                      onClick={() => setShowSaveDialog(true)}
                      disabled={!data.sourceHeader || !data.targetHeader || uploading || data.headers.length === 0}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {uploading ? "Uploading..." : data.headers.length === 0 ? "Loading..." : "Save as Glossary"}
                    </Button>
                    {saveError && (
                      <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mt-2 text-xs">
                        {saveError}
                      </div>
                    )}
                    {saveSuccess && (
                      <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mt-2 text-xs">
                        Glossary config saved successfully!
                      </div>
                    )}
                  </div>
                </div>
              )}


              {/* Save Template Dialog */}
              <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Save Glossary</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium">Glossary Name</Label>
                      <Input
                        value={templateName}
                        onChange={(e) => setTemplateName(e.target.value)}
                        placeholder="Enter glossary name"
                        className="mt-1 h-10 rounded-md"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Description</Label>
                      <Input
                        value={templateDescription}
                        onChange={(e) => setTemplateDescription(e.target.value)}
                        placeholder="Brief description of this term base"
                        className="mt-1 h-10 rounded-md"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Configuration Preview</Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded-md text-xs text-gray-600">
                        <div>
                          <strong>File:</strong> {data.file?.name}
                        </div>
                        <div>
                          <strong>Source:</strong> {data.sourceHeader}
                        </div>
                        <div>
                          <strong>Target:</strong> {data.targetHeader}
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowSaveDialog(false)} className="h-8 rounded-md">
                        Cancel
                      </Button>
                                              <Button
                          onClick={handleSaveTemplate}
                          disabled={!templateName.trim() || templateSaving}
                          className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
                        >
                          {templateSaving ? "Saving..." : "Save Glossary"}
                        </Button>
                    </div>
                    {templateSaveError && (
                      <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mt-2 text-xs">
                        {templateSaveError}
                      </div>
                    )}
                                          {templateSaveSuccess && (
                        <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mt-2 text-xs">
                          Glossary saved successfully!
                        </div>
                      )}
                  </div>
                </DialogContent>
              </Dialog>
        </CardContent>
      </Card>
    </div>
  )
}
