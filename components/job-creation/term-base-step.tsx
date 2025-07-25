"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Upload, FileText, X, Save } from "lucide-react"
import { uploadDocument, updateJobTermBaseConfig } from "@/services/jobService"
import { createTermBaseTemplate, getProjectTermBaseTemplates } from "@/services/projectService"
import * as XLSX from "xlsx"
// import './term-base-step.css'; // Add this import for custom slider styles


interface TermBaseStepProps {
  data: {
    isActive: boolean
    file: File | null
    sourceHeader: string
    targetHeader: string
    headers: string[]
    selectedTemplate: string
    cutoffLength: number // new field
    fuzzyLength: number // new field
    uploadedFileId?: string | number
  }
  onChange: (data: any) => void
  jobId: number // <-- add jobId prop
  projectId?: number // Optional, if needed for template saving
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

export function TermBaseStep({ data, onChange, jobId, projectId }: TermBaseStepProps) {
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [templateName, setTemplateName] = useState("")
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

  useEffect(() => {
    async function fetchTemplates() {
      if (!projectId) return
      try {
        const res = await getProjectTermBaseTemplates(projectId)
        // Expecting res to be an array of templates
        const mapTemplate = (t: any) => ({
          id: String(t.id),
          name: t.name,
          description: t.description,
          createdAt: t.createdAt || t.created_at || new Date().toISOString().split("T")[0]
        })
        if (Array.isArray(res)) {
          setSavedTemplates(res.map(mapTemplate))
        } else if (Array.isArray(res?.data)) {
          setSavedTemplates(res.data.map(mapTemplate))
        }
      } catch (err) {
        // fallback to mock templates if error
        setSavedTemplates(mockTermBaseTemplates)
      }
    }
    fetchTemplates()
  }, [projectId])

  // Default values for new fields if not present
  const cutoffLength = typeof data.cutoffLength === 'number' ? data.cutoffLength : 0;
  const fuzzyLength = typeof data.fuzzyLength === 'number' ? data.fuzzyLength : 0;

  const handleFileSelect = async (file: File) => {
    setUploading(true)
    setUploadError(null)
    try {
      // Extract headers from Excel file
      let headers: string[] = []
      const reader = new FileReader()
      reader.onload = async (e) => {
        const dataArr = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(dataArr, { type: "array" })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        headers = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })[0] as string[]
        // Upload file
        const uploadRes = await uploadDocument(file)
        const fileId = uploadRes?.data?.id || uploadRes?.id || null
        setUploadedFileId(fileId)
        onChange({
          ...data,
          file,
          headers: headers || [],
          sourceHeader: "",
          targetHeader: "",
          uploadedFileId: fileId,
        })
        setUploading(false)
      }
      reader.readAsArrayBuffer(file)
    } catch (err) {
      setUploadError("Failed to upload file. Please try again.")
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
    if (!templateName.trim() || !data.file || !termBaseId || typeof projectId !== 'number') return
    setTemplateSaving(true)
    setTemplateSaveError(null)
    setTemplateSaveSuccess(false)
    try {
      const payload = {
        name: templateName,
        description: templateDescription,
        term_base: termBaseId
      }
      await createTermBaseTemplate(projectId, payload)
      setTemplateSaveSuccess(true)
      setSavedTemplates([{ id: Date.now().toString(), name: templateName, description: templateDescription, createdAt: new Date().toISOString().split("T")[0] }, ...savedTemplates])
      setTemplateName("")
      setTemplateDescription("")
      setShowSaveDialog(false)
    } catch (err) {
      setTemplateSaveError("Failed to save template. Please try again.")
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

  const handleSaveTermBaseConfig = async () => {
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
      const payload = {
        file: Number(data.uploadedFileId),
        name: data.file?.name || "term-base-file",
        src_header: data.sourceHeader,
        trg_header: data.targetHeader,
        cutoff: data.cutoffLength,
        fuzzy_length: data.fuzzyLength,
      }
      const response = await updateJobTermBaseConfig(jobId, payload)
      // Store term base id from response
      const termbaseId = response?.data?.id || response?.id || null
      setTermBaseId(termbaseId)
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
              <Label className="text-sm font-medium">Enable Term Base Processing</Label>
              <p className="text-xs text-gray-500 mt-1">Use terminology database for enhanced translation accuracy</p>
            </div>
            <Switch checked={data.isActive} onCheckedChange={(checked) => onChange({ ...data, isActive: checked })} />
          </div>

          {/* New fields: cutoffLength and fuzzyLength sliders */}
          {data.isActive && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Cutoff Length</Label>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    value={cutoffLength}
                    onChange={e => onChange({ ...data, cutoffLength: Number(e.target.value) })}
                    className="w-full mt-2 theme-slider"
                  />
                  <div className="text-xs text-gray-600 mt-1">{cutoffLength}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Fuzzy Length</Label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={fuzzyLength}
                    onChange={e => onChange({ ...data, fuzzyLength: Number(e.target.value) })}
                    className="w-full mt-2 theme-slider"
                  />
                  <div className="text-xs text-gray-600 mt-1">{fuzzyLength}</div>
                </div>
              </div>

              {/* Template Selection - Only shown when term base is active */}
              <div className="border-t pt-4">
                <Label className="text-sm font-medium">Use Saved Template (Optional)</Label>
                <Select value={data.selectedTemplate} onValueChange={handleSelectTemplate}>
                  <SelectTrigger className="mt-1 h-8 rounded-md">
                    <SelectValue placeholder="Choose a saved term base template" />
                  </SelectTrigger>
                  <SelectContent>
                    {savedTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{template.name}</span>
                          <span className="text-xs text-gray-500">{template.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* File Upload */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Upload Term Base File *</Label>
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
                          accept=".xlsx"
                          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                          disabled={uploading}
                        />
                      </label>
                    </p>
                    <p className="text-xs text-gray-500">Only .xlsx files supported</p>
                    {uploading && <div className="text-xs text-gray-500 mt-2">Uploading...</div>}
                  </div>
                ) : (
                  <div className="border rounded-lg p-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-[#35b083]" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{data.file.name}</p>
                          <p className="text-xs text-gray-500">{(data.file.size / 1024 / 1024).toFixed(2)} MB</p>
                          {uploadedFileId && (
                            <p className="text-xs text-green-600">Uploaded (ID: {uploadedFileId})</p>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={removeFile} className="h-5 w-5 rounded-md">
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Column Mapping */}
              {data.file && data.headers.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-gray-900">Column Mapping</h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-medium">Source Header *</Label>
                      <Select
                        value={data.sourceHeader}
                        onValueChange={(value) => onChange({ ...data, sourceHeader: value })}
                      >
                        <SelectTrigger className="mt-1 h-8 rounded-md">
                          <SelectValue placeholder="Select source header" />
                        </SelectTrigger>
                        <SelectContent>
                          {data.headers.map((header) => (
                            <SelectItem key={header} value={header}>
                              {header}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Target Header *</Label>
                      <Select
                        value={data.targetHeader}
                        onValueChange={(value) => onChange({ ...data, targetHeader: value })}
                      >
                        <SelectTrigger className="mt-1 h-8 rounded-md">
                          <SelectValue placeholder="Select target header" />
                        </SelectTrigger>
                        <SelectContent>
                          {data.headers.map((header) => (
                            <SelectItem key={header} value={header}>
                              {header}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Save Term Base Config Button */}
                  <div className="pt-2">
                    <Button
                      className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md text-xs"
                      onClick={handleSaveTermBaseConfig}
                      disabled={saving || !data.uploadedFileId || !data.sourceHeader || !data.targetHeader}
                    >
                      {saving ? "Saving..." : "Save Term Base Config"}
                    </Button>
                    {saveError && (
                      <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mt-2 text-xs">
                        {saveError}
                      </div>
                    )}
                    {saveSuccess && (
                      <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mt-2 text-xs">
                        Term base config saved successfully!
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Save Template Option */}
              {data.file && data.sourceHeader && data.targetHeader && (
                <div className="flex gap-2 pt-2 border-t">
                  <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="h-7 text-xs rounded-md bg-transparent">
                        <Save className="w-3 h-3 mr-1" />
                        Save as Template
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Save Term Base Template</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium">Template Name</Label>
                          <Input
                            value={templateName}
                            onChange={(e) => setTemplateName(e.target.value)}
                            placeholder="Enter template name"
                            className="mt-1 h-8 rounded-md"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium">Description</Label>
                          <Input
                            value={templateDescription}
                            onChange={(e) => setTemplateDescription(e.target.value)}
                            placeholder="Brief description of this term base"
                            className="mt-1 h-8 rounded-md"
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
                            {templateSaving ? "Saving..." : "Save Template"}
                          </Button>
                          {templateSaveError && (
                            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mt-2 text-xs">
                              {templateSaveError}
                            </div>
                          )}
                          {templateSaveSuccess && (
                            <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mt-2 text-xs">
                              Template saved successfully!
                            </div>
                          )}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
