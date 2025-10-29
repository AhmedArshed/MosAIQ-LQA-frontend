"use client"
import { useState, useEffect } from "react"
import { uploadTermBase, TermBaseUploadPayload, getTermBases, TermBase, updateTermBase } from "@/services/jobService"
import { useToast } from "@/hooks/use-toast"
import {
  TermBaseConfig,
  ExistingTermBases,
  FileUpload,
  ColumnMapping,
  SaveTemplateDialog,
  readHeaders
} from "./term-base"

interface TermBaseStepProps {
  data: {
    isActive: boolean
    file: File | null
    sourceHeader: string
    targetHeader: string
    headers: string[]
    selectedTemplate: string
    selectedTermBase?: string
    cutoffLength: number
    fuzzyLength: number
    uploadedFileId?: string | number
    customName?: string
    termBaseId?: number
  }
  onChange: (data: any) => void
  jobId: number
  projectId?: number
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
  const [uploadProgress, setUploadProgress] = useState(0)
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

  const handleFileSelect = async (file: File) => {
    console.log('handleFileSelect called with file:', file.name, file.size);
    
    setUploading(true)
    setUploadError(null)
    setUploadProgress(0)
    console.log('Termbase upload started, progress:', 0)

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + 10;
          console.log('Termbase upload progress:', newProgress);
          if (newProgress >= 90) return 90;
          return newProgress;
        });
      }, 200);

      // Validate required parameters
      if (!project || !project.client) {
        clearInterval(progressInterval);
        throw new Error("Project or client information is not available")
      }
      
      if (!sourceLanguage || !sourceLanguage.id) {
        clearInterval(progressInterval);
        throw new Error("Source language information is not available")
      }
      
      if (!targetLanguage || !targetLanguage.id) {
        clearInterval(progressInterval);
        throw new Error("Target language information is not available")
      }

      // Read headers for column mapping
      let headers: string[] = []
      if (/\.(csv|tsv|xlsx)$/i.test(file.name)) {
        headers = await readHeaders(file)
      }

      // Upload file to server using the proper API
      const uploadPayload: TermBaseUploadPayload = {
        file,
        client_id: typeof project.client === 'object' ? project.client.id : project.client,
        source_language_id: sourceLanguage.id,
        target_language_id: targetLanguage.id
        // custom_name will be set later when user saves the template
      }
      
      const uploadRes = await uploadTermBase(uploadPayload)
      console.log('uploadTermBase API response:', uploadRes);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      console.log('Termbase upload completed, progress:', 100);
      
      // Try different possible response structures for the file ID
      const uploadedFileId = uploadRes?.data?.id || 
                           uploadRes?.id || 
                           uploadRes?.term_base_id ||
                           uploadRes?.file_id ||
                           null

      toast({
        title: "Success",
        description: "Term base uploaded successfully",
      })

      // Refresh available term bases
      await fetchAvailableTermBases()

      // Update form data with uploaded file info and clear any selected existing termbase
      onChange({
        ...data,
        file,
        headers: headers || [],
        sourceHeader: "",
        targetHeader: "",
        uploadedFileId: uploadedFileId,
        selectedTermBase: "", // Clear existing termbase selection when uploading new file
      })
    } catch (err: any) {
      console.error('File upload error:', err)
      const errorMessage = err?.message || "Failed to upload file. Please try again."
      setUploadError(errorMessage)
      setUploadProgress(0);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setUploading(false)
      setTimeout(() => setUploadProgress(0), 1000);
    }
  }

  const removeFile = () => {
    // Reset all upload-related state
    setUploadedFileId(undefined)
    setUploading(false)
    setUploadProgress(0)
    setUploadError(null)
    setSaveSuccess(false)
    setSaveError(null)
    setTemplateSaveSuccess(false)
    setTemplateSaveError(null)
    
    // Reset all form data related to the file
    onChange({
      ...data,
      file: null,
      headers: [],
      sourceHeader: "",
      targetHeader: "",
      uploadedFileId: undefined,
      selectedTermBase: "",
      customName: "",
      termBaseId: undefined,
    })
  }

  const handleSelectTermBase = (value: string) => {
    console.log('Selected term base:', value);
    
    // Handle clear selection
    if (value === "clear") {
      onChange({ ...data, selectedTermBase: "" });
      return;
    }
    
    // If a term base is selected, extract language information and update parent form
    if (value) {
      const selectedTermBase = availableTermBases.find(tb => tb.id.toString() === value);
      if (selectedTermBase) {
        console.log('Selected term base details:', selectedTermBase);
        
        // Find language IDs from the project's language arrays
        const sourceLang = project.source_languages.find(lang => 
          lang.name === selectedTermBase.source_language || 
          lang.code === selectedTermBase.source_language
        );
        const targetLang = project.target_languages.find(lang => 
          lang.name === selectedTermBase.target_language || 
          lang.code === selectedTermBase.target_language
        );
        
        // Update termbase data and also trigger parent form update with language info
        onChange({
          ...data,
          selectedTermBase: value,
          file: null,
          headers: [],
          sourceHeader: "",
          targetHeader: "",
          uploadedFileId: undefined
        });
        
        // If we found matching languages, update the parent form with source and target language IDs
        if (sourceLang && targetLang) {
          console.log('Found matching languages:', { sourceLang, targetLang });
          
          // Show success toast to inform user that languages were auto-set
          toast({
            title: "Languages Auto-Selected",
            description: `Source: ${sourceLang.name} → Target: ${targetLang.name}`,
          });
          
          // Update the parent form with language information
          onChange({
            ...data,
            selectedTermBase: value,
            file: null,
            headers: [],
            sourceHeader: "",
            targetHeader: "",
            uploadedFileId: undefined,
            // Add language information that the parent can use
            _autoSetLanguages: {
              sourceLanguageId: sourceLang.id,
              targetLanguageId: targetLang.id,
              sourceLanguageName: sourceLang.name,
              targetLanguageName: targetLang.name
            }
          });
        } else {
          console.warn('Could not find matching languages for termbase:', {
            termbaseSource: selectedTermBase.source_language,
            termbaseTarget: selectedTermBase.target_language,
            availableSource: project.source_languages.map(l => l.name),
            availableTarget: project.target_languages.map(l => l.name)
          });
          
          // Show warning toast if languages couldn't be matched
          toast({
            title: "Language Mismatch",
            description: "Could not automatically set languages from termbase. Please set them manually.",
            variant: "destructive"
          });
        }
      }
    } else {
      onChange({ ...data, selectedTermBase: value });
    }
  }

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || !data.file || !data.sourceHeader || !data.targetHeader) return
    
    if (uploading) {
      toast({
        title: "Please Wait",
        description: "Please wait for the upload to complete before saving template.",
        variant: "destructive"
      })
      return
    }
    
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
        name: templateName, // ✅ Use only the name from glossary input field
        src_header: data.sourceHeader,
        trg_header: data.targetHeader,
        is_saved: true
      }
      
      await updateTermBase(payload)
      
      setTemplateSaveSuccess(true)
      setSavedTemplates([{ 
        id: Date.now().toString(), 
        name: templateName, 
        description: templateDescription, 
        createdAt: new Date().toISOString().split("T")[0] 
      }, ...savedTemplates])
      
      toast({
        title: "Success",
        description: "Glossary saved successfully!",
      })
      
      setTemplateName("")
      setTemplateDescription("")
      setShowSaveDialog(false)
    } catch (err) {
      console.error('Failed to save template:', err)
      setTemplateSaveError("Failed to save template. Please try again.")
      toast({
        title: "Error",
        description: "Failed to save glossary. Please try again.",
        variant: "destructive"
      })
    } finally {
      setTemplateSaving(false)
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
      toast({
        title: "Success",
        description: "Glossary configuration saved successfully!"
      })
    } catch (err) {
      setSaveError("Failed to save term base config. Please try again.")
      toast({
        title: "Error",
        description: "Failed to save glossary configuration. Please try again.",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  const handleTargetHeaderChange = async (value: string) => {
    // Update the target header in the form data
    onChange({ ...data, targetHeader: value })
    
    // Call updateTermBase API with is_saved: false when target column is selected
    if (value && data.uploadedFileId && data.sourceHeader) {
      try {
        const payload = {
          term_base_id: Number(data.uploadedFileId),
          src_header: data.sourceHeader,
          trg_header: value,
          is_saved: false
        }
        
        console.log('Calling updateTermBase with is_saved: false, payload:', payload)
        const response = await updateTermBase(payload)
        console.log('updateTermBase API response:', response)
        
        // Extract term_base_id from response and store it in form data
        const termBaseId = response?.data?.term_base_id || 
                          response?.term_base_id || 
                          response?.data?.id || 
                          response?.id
        
        if (termBaseId) {
          console.log('Captured term_base_id:', termBaseId)
          onChange({ ...data, targetHeader: value, termBaseId: Number(termBaseId) })
        }
        
        toast({
          title: "Success",
          description: "Term base configuration updated successfully",
        })
      } catch (err: any) {
        console.error('Error calling updateTermBase API:', err)
        const errorMessage = err?.message || "Failed to update term base configuration"
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive"
        })
      }
    }
  }

  return (
    <div className="space-y-4">
      <TermBaseConfig 
        isActive={data.isActive}
        onToggle={(checked) => onChange({ ...data, isActive: checked })}
        project={project}
      />

      <ExistingTermBases
        isActive={data.isActive}
        selectedTermBase={data.selectedTermBase || ""}
        onSelectTermBase={handleSelectTermBase}
        availableTermBases={availableTermBases}
        loadingTermBases={loadingTermBases}
      />

      <FileUpload
        isActive={data.isActive}
        file={data.file}
        uploading={uploading}
        uploadProgress={uploadProgress}
        uploadedFileId={data.uploadedFileId}
        onFileSelect={handleFileSelect}
        onRemoveFile={removeFile}
      />

      <ColumnMapping
        isActive={data.isActive}
        file={data.file}
        headers={data.headers}
        sourceHeader={data.sourceHeader}
        targetHeader={data.targetHeader}
        uploading={uploading}
        onSourceHeaderChange={(value) => onChange({ ...data, sourceHeader: value })}
        onTargetHeaderChange={handleTargetHeaderChange}
        onSaveTemplate={() => setShowSaveDialog(true)}
        saveError={saveError || undefined}
        saveSuccess={saveSuccess}
      />

      <SaveTemplateDialog
        open={showSaveDialog}
        onOpenChange={setShowSaveDialog}
        templateName={templateName}
        templateDescription={templateDescription}
        onTemplateNameChange={setTemplateName}
        onTemplateDescriptionChange={setTemplateDescription}
        onSave={handleSaveTemplate}
        onCancel={() => setShowSaveDialog(false)}
        saving={templateSaving}
        error={templateSaveError || undefined}
        success={templateSaveSuccess}
        fileName={data.file?.name}
        sourceHeader={data.sourceHeader}
        targetHeader={data.targetHeader}
      />
    </div>
  )
}
