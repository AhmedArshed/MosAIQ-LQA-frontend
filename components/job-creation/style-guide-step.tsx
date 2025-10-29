"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Upload, FileText, X, Sparkles, Save, Copy } from "lucide-react"
import { uploadDocument, createStyleGuide, uploadStyleGuide, updateStyleGuide, getStyleGuideStatus, getStyleGuide, getStyleGuideText, processStyleGuideWithAI, StyleGuideUploadPayload } from "@/services/jobService"
import { useToast } from "@/hooks/use-toast"
import { getProjectStyleGuideTemplates } from "@/services/projectService"

interface StyleGuideStepProps {
  data: {
    files: File[]
    styleGuidePrompt: string
    selectedTemplate: string
    isGenerating: boolean
    uploadedFileIds?: number[]
    uploadedStyleGuideId?: number
  }
  onChange: (data: any) => void
  jobId: number
  project?: {
    id: number
    client: {
      id: number
    }
    source_languages: Array<{ id: number }>
    target_languages: Array<{ id: number }>
  }
}

// Mock saved templates
const mockTemplates = [
  {
    id: "1",
    name: "Corporate Formal",
    prompt:
      "Use formal, professional tone. Avoid contractions. Use third person perspective. Maintain consistent terminology for technical terms. Follow AP style guide for punctuation and capitalization.",
    createdAt: "2024-01-15",
    createdBy: "admin@gmail.com",
  },
  {
    id: "2",
    name: "Marketing Casual",
    prompt:
      "Use conversational, friendly tone. Include contractions where natural. Use active voice. Keep sentences concise and engaging. Use brand-specific terminology consistently.",
    createdAt: "2024-01-10",
    createdBy: "admin@gmail.com",
  },
  {
    id: "3",
    name: "Technical Documentation",
    prompt:
      "Use clear, precise language. Define technical terms on first use. Use numbered lists for procedures. Maintain consistent formatting. Use imperative mood for instructions.",
    createdAt: "2024-01-05",
    createdBy: "admin@gmail.com",
  },
]

export function StyleGuideStep({ jobId, data, onChange, project }: StyleGuideStepProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [templateName, setTemplateName] = useState("")
  const [savedTemplates, setSavedTemplates] = useState(mockTemplates)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [savingUploaded, setSavingUploaded] = useState(false)
  const [saveUploadedError, setSaveUploadedError] = useState<string | null>(null)
  const [saveUploadedSuccess, setSaveUploadedSuccess] = useState(false)
  const [aiProcessing, setAiProcessing] = useState(false)
  const [aiProcessed, setAiProcessed] = useState(false)
  const [extractedText, setExtractedText] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTemplates() {
      if (!project?.id) return
      try {
        const res = await getProjectStyleGuideTemplates(project.id.toString())
        // Map API response to template format
              const mapGlossary = (t: any) => ({
        id: String(t.id),
        name: t.name,
        prompt: t.prompt || t.text || "",
        createdAt: t.createdAt || t.created_at || new Date().toISOString().split("T")[0],
        createdBy: t.createdBy || t.created_by || t.created_by_name || 'Unknown'
      })
        if (Array.isArray(res)) {
          setSavedTemplates(res.map(mapGlossary))
        } else if (Array.isArray(res?.data)) {
          setSavedTemplates(res.data.map(mapGlossary))
        }
      } catch (err) {
        setSavedTemplates(mockTemplates)
      }
    }
    fetchTemplates()
  }, [project?.id])

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files)
    }
  }

  const handleFileSelect = async (files: File[]) => {
    if (!project) {
      setUploadError("Project data is required for upload");
      return;
    }

    // Prevent duplicate uploads by name during job creation session
    const incomingNames = new Set(files.map(f => f.name.trim().toLowerCase()))
    const existingNames = new Set((data.files || []).map(f => f.name.trim().toLowerCase()))
    const duplicates = Array.from(incomingNames).filter(n => existingNames.has(n))
    if (duplicates.length > 0) {
      setUploadError(`Duplicate file${duplicates.length > 1 ? 's' : ''} not allowed: ${duplicates.join(', ')}`)
      return
    }

    setUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) return 90;
          return prev + 10;
        });
      }, 200);

      // Upload files using the new style guide API
      const uploadRes = await uploadStyleGuide({
        files: files,
        client_id: typeof project.client === 'object' ? project.client.id : project.client,
        source_language_id: project.source_languages[0]?.id || 0,
        target_language_id: project.target_languages[0]?.id || 0,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!uploadRes.success) {
        throw new Error(uploadRes.message || "Failed to upload style guide files");
      }

      // Update form data with uploaded files and remember style guide id for saving
      const newStyleGuideId = uploadRes.style_guide_id || uploadRes.data?.id
      onChange({
        ...data,
        files: [...data.files, ...files],
        uploadedFileIds: [...(data.uploadedFileIds || []), ...(uploadRes.data?.files?.map(f => f.id) || [])],
        uploadedStyleGuideId: newStyleGuideId
      });

      // Upload completed - no automatic processing
      if (newStyleGuideId) {
        console.log('[StyleGuide] Upload completed for ID:', newStyleGuideId)
        // Store extracted text if available
        const extracted = (uploadRes as any)?.extracted_text || (uploadRes as any)?.data?.extracted_text
        if (extracted) {
          setExtractedText(extracted)
        }
        toast({ title: 'Style guide uploaded', description: 'Click "AI Summarize" to process the content.' })
        setAiProcessed(false) // Reset AI processing state
      }
    } catch (err) {
      console.error('Style guide upload error:', err);
      setUploadError("Failed to upload style guide files. Please try again.");
      setUploadProgress(0);
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleCopyText = () => {
    if (extractedText) {
      onChange({ ...data, styleGuidePrompt: extractedText })
      toast({ title: 'Text copied', description: 'Extracted text has been copied to the style guide input.' })
    }
  }

  const handleAIProcess = async () => {
    if (!data.uploadedStyleGuideId) return
    
    setAiProcessing(true)
    setUploadError(null)
    
    try {
      console.log('[StyleGuide] Starting AI processing for ID:', data.uploadedStyleGuideId)
      
      // Call the AI process API
      await processStyleGuideWithAI(data.uploadedStyleGuideId)
      
      // Start polling for completion
      let attempts = 0
      const maxAttempts = 60 // ~2 minutes with 2s interval
      while (attempts < maxAttempts) {
        console.log(`[StyleGuide] Poll attempt ${attempts + 1}/${maxAttempts} for ID:`, data.uploadedStyleGuideId)
        // eslint-disable-next-line no-await-in-loop
        const statusRes = await getStyleGuideStatus(Number(data.uploadedStyleGuideId))
        const status = (statusRes?.status || (statusRes as any)?.data?.status || '').toString().toLowerCase()
        console.log('[StyleGuide] Current status:', status)
        
        if (status === 'completed') {
          // eslint-disable-next-line no-await-in-loop
          const sgRes = await getStyleGuide(Number(data.uploadedStyleGuideId))
          const contentBackup = (sgRes as any)?.data?.content_backup || (sgRes as any)?.content_backup || ''
          console.log('[StyleGuide] Completed. Fetched content length:', String(contentBackup || '').length)
          onChange({ ...data, styleGuidePrompt: String(contentBackup || '') })
          toast({ title: 'AI processing completed', description: 'Style guide content extracted successfully.' })
          setAiProcessed(true)
          break
        }
        
        if (status === 'failed') {
          console.error('[StyleGuide] AI processing failed for ID:', data.uploadedStyleGuideId)
          setUploadError('AI processing failed. Please try again.')
          toast({ title: 'AI processing failed', description: 'Please try processing again.', variant: 'destructive' })
          break
        }
        
        // eslint-disable-next-line no-await-in-loop
        await new Promise(r => setTimeout(r, 2000))
        attempts += 1
      }
      
      if (attempts >= maxAttempts) {
        setUploadError('AI processing timed out. Please try again.')
        toast({ title: 'Processing timeout', description: 'AI processing took too long. Please try again.', variant: 'destructive' })
      }
      
    } catch (error: any) {
      console.error('[StyleGuide] AI processing error:', error)
      setUploadError('Failed to process style guide with AI. Please try again.')
      toast({ title: 'AI processing error', description: 'Failed to process style guide. Please try again.', variant: 'destructive' })
    } finally {
      setAiProcessing(false)
    }
  };

  const handleSaveUploadedStyleGuide = async () => {
    if (!data.uploadedStyleGuideId) return
    setSavingUploaded(true)
    setSaveUploadedError(null)
    setSaveUploadedSuccess(false)
    try {
      await updateStyleGuide(data.uploadedStyleGuideId, { is_saved: true })
      setSaveUploadedSuccess(true)
      toast({
        title: "Success",
        description: "Style guide saved successfully!"
      })
    } catch (err: any) {
      setSaveUploadedError(err?.message || 'Failed to save style guide. Please try again.')
      toast({
        title: "Error",
        description: "Failed to save style guide. Please try again.",
        variant: "destructive"
      })
    } finally {
      setSavingUploaded(false)
    }
  }

  const removeFile = (index: number) => {
    const updatedFiles = data.files.filter((_, i) => i !== index)
    const updatedFileIds = data.uploadedFileIds?.filter((_, i) => i !== index) || []
    
    // Reset upload-related state if removing all files
    if (updatedFiles.length === 0) {
      setUploading(false)
      setUploadProgress(0)
      setUploadError(null)
      setSaveUploadedSuccess(false)
      setSaveUploadedError(null)
      setAiProcessed(false)
      setAiProcessing(false)
      
      // Reset the file input value
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
    
    onChange({
      ...data,
      files: updatedFiles,
      uploadedFileIds: updatedFileIds,
      // Reset style guide prompt if no files remain
      styleGuidePrompt: updatedFiles.length === 0 ? "" : data.styleGuidePrompt,
    })
  }

  const handleSummarizeByAI = async () => {
    if (data.files.length === 0) return

    onChange({ ...data, isGenerating: true })

    // Simulate AI processing
    setTimeout(() => {
      const generatedPrompt = `Based on the uploaded style guide documents, maintain a professional and consistent tone throughout the translation. Use formal language structure, avoid colloquialisms, and ensure technical terminology remains consistent. Follow the brand voice guidelines specified in the documents, maintaining the same level of formality and style conventions. Pay attention to punctuation rules, capitalization standards, and formatting requirements as outlined in the style guide.`

      onChange({
        ...data,
        styleGuidePrompt: generatedPrompt,
        isGenerating: false,
      })
    }, 2000)
  }

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || !data.styleGuidePrompt.trim()) return

    try {
      // Step 1: Upload the style guide as a text file
      // Create a blob from the text content
      const blob = new Blob([data.styleGuidePrompt], { type: 'text/plain' })
      const file = new File([blob], `${templateName}.txt`, { type: 'text/plain' })
      
      // Get project info for upload
      if (!project?.client || !project.source_languages?.[0] || !project.target_languages?.[0]) {
        throw new Error('Project information is incomplete')
      }

      const uploadPayload: StyleGuideUploadPayload = {
        files: [file],
        client_id: typeof project.client === 'object' ? project.client.id : project.client,
        source_language_id: project.source_languages[0].id,
        target_language_id: project.target_languages[0].id,
      }

      console.log('Uploading style guide:', uploadPayload)
      const uploadResponse = await uploadStyleGuide(uploadPayload)
      console.log('Upload response:', uploadResponse)

      // Step 2: Update the uploaded style guide with name and mark as saved
      const styleGuideId = uploadResponse?.style_guide_id || uploadResponse?.data?.id
      if (styleGuideId) {
        await updateStyleGuide(styleGuideId, {
          name: templateName,
          content_backup: data.styleGuidePrompt,
          is_saved: true
        });

        console.log('Style guide saved as template successfully:', styleGuideId);

        const newGlossary = {
          id: styleGuideId.toString(),
          name: templateName,
          prompt: data.styleGuidePrompt,
          createdAt: new Date().toISOString().split("T")[0],
          createdBy: "Current User",
        }

        setSavedTemplates([newGlossary, ...savedTemplates])
        setTemplateName("")
        setShowSaveDialog(false)
        
        toast({
          title: "Template saved successfully",
          description: `"${templateName}" has been saved as a reusable template.`,
        })
      } else {
        throw new Error('No style guide ID returned from upload')
      }
    } catch (err: any) {
      console.error('Error saving style guide template:', err);
      toast({
        title: "Failed to save template",
        description: err?.message || "Could not save style guide template. Please try again.",
        variant: "destructive"
      })
    }
  }

  const handleSelectGlossary = async (glossaryId: string) => {
    console.log('Glossary selected:', glossaryId)
    console.log('Available templates:', savedTemplates)
    const glossary = savedTemplates.find((t) => t.id === glossaryId)
    if (glossary) {
      console.log('Glossary found:', glossary)
      
      try {
        // Fetch the style guide content from the API
        console.log('Fetching style guide content for ID:', glossaryId)
        const response = await getStyleGuideText(Number(glossaryId))
        console.log('Style guide API response:', response)
        
        // Extract content from the API response
        const contentBackup = response?.data?.content_backup || response?.content_backup || ''
        console.log('Extracted content length:', String(contentBackup || '').length)
        
        // Update the form data with the selected template and fetched content
        onChange({
          ...data,
          selectedTemplate: glossaryId,
          styleGuidePrompt: contentBackup || glossary.prompt, // Use API content or fallback to template prompt
        })
        
        // Show success message
        toast({
          title: "Style guide loaded",
          description: `"${glossary.name}" content has been loaded. You can edit the instructions below.`,
        })
      } catch (error: any) {
        console.error('Error fetching style guide content:', error)
        
        // Fallback to template prompt if API fails
        onChange({
          ...data,
          selectedTemplate: glossaryId,
          styleGuidePrompt: glossary.prompt,
        })
        
        toast({
          title: "Style guide loaded",
          description: `"${glossary.name}" template has been applied. You can edit the instructions below.`,
        })
      }
      
      // Optionally try to create style guide for the job (non-blocking)
      if (!jobId) {
        console.warn('jobId is not available, skipping style guide creation')
        return
      }
      
      try {
        console.log('Creating style guide with jobId:', jobId, 'and payload:', {
          name: glossary.name,
          src: "glossary",
          style_guide: Number(glossaryId)
        })
        
        const result = await createStyleGuide(jobId, {
          name: glossary.name,
          src: "glossary",
          style_guide: Number(glossaryId)
        })
        console.log('Style guide created successfully:', result)
      } catch (err: any) {
        console.error('Error creating style guide - Full error object:', err)
        console.error('Error type:', typeof err)
        console.error('Error constructor:', err?.constructor?.name)
        console.error('Error details:', {
          message: err?.message || 'No message',
          status: err?.status || 'No status',
          payload: err?.payload || 'No payload',
          response: err?.response || 'No response',
          stack: err?.stack || 'No stack'
        })
        
        // Convert error to string for better logging
        const errorString = err?.toString() || 'Unknown error'
        console.error('Error as string:', errorString)
        
        // Don't show error toast since the main functionality (template selection) still works
      }
    } else {
      console.log('Glossary not found for ID:', glossaryId)
      toast({
        title: "Template not found",
        description: "The selected template could not be found.",
        variant: "destructive"
      })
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

  return (
    <div className="space-y-4">
      {/* Template Selection */}
      <Card className="rounded-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Use Saved Style Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label className="text-sm font-medium">Select Style Guide (Optional)</Label>
            <Select value={data.selectedTemplate} onValueChange={handleSelectGlossary}>
              <SelectTrigger className="mt-1 h-10 rounded-md justify-start text-left">
                <SelectValue placeholder="Choose a saved style guide" />
              </SelectTrigger>
              <SelectContent>
                                  {savedTemplates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{template.name}</span>
                        <span className="text-xs text-gray-500">
                          Created: {template.createdAt} by {template.createdBy || 'Unknown'}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* OR Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-300"></div>
        <span className="text-sm font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-full">OR</span>
        <div className="flex-1 h-px bg-gray-300"></div>
      </div>

      {/* File Upload */}
      <Card className="rounded-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload Style Guide Files
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {uploadError && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
              {uploadError}
            </div>
          )}
          
          <div
            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
              dragActive ? "border-[#35b083] bg-[#35b083]/5" : "border-gray-300"
            } ${uploading ? "opacity-50 pointer-events-none" : ""}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900 mb-1">
              Drop your style guide files here, or{" "}
              <label className="text-[#35b083] cursor-pointer hover:underline">
                browse
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => e.target.files && handleFileSelect(Array.from(e.target.files))}
                />
              </label>
            </p>
            <p className="text-xs text-gray-500">Supported: PDF, DOC, DOCX, TXT</p>
            
            {uploading && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Uploading...</span>
                  <span className="text-[#35b083] font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-[#35b083] h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {data.files.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Uploaded Files:</Label>
              {data.files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#35b083]" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{file.name}</p>
                      <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeFile(index)} className="h-6 w-6 rounded-md">
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Action Buttons - Show when files are uploaded */}
          {data.files.length > 0 && data.uploadedStyleGuideId && (
            <div className="flex gap-2">
              {/* AI Summarize Button - Show when not yet processed */}
              {!aiProcessed && (
                <Button
                  onClick={handleAIProcess}
                  disabled={aiProcessing}
                  className="flex-1 bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
                >
                  {aiProcessing ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 mr-2" />
                      AI Summarize
                    </>
                  )}
                </Button>
              )}
              
              {/* Copy Text Button - Show when extracted text is available */}
              {extractedText && (
                <Button
                  onClick={handleCopyText}
                  variant="outline"
                  className="flex-1 h-8 rounded-md"
                >
                  <Copy className="w-3 h-3 mr-2" />
                  Copy Text
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* OR Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-300"></div>
        <span className="text-sm font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-full">OR</span>
        <div className="flex-1 h-px bg-gray-300"></div>
      </div>

      {/* Style Guide Prompt */}
      <Card className="rounded-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Write Custom Style Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-sm font-medium">Style Guide Instructions *</Label>
            <Textarea
              value={data.styleGuidePrompt}
              onChange={(e) => onChange({ ...data, styleGuidePrompt: e.target.value })}
              placeholder="Enter detailed style guide instructions for the translation. Include tone, voice, formatting requirements, terminology preferences, and any specific guidelines..."
              className="mt-1 min-h-[120px] rounded-md resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Provide detailed instructions about tone, style, terminology, and formatting requirements. Maximum 20,000 characters.
            </p>
          </div>

          {data.styleGuidePrompt.trim() && (
            <div className="flex gap-2">
              <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 text-xs rounded-md bg-transparent">
                    <Save className="w-3 h-3 mr-1" />
                    Save as Style Guide
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Save Style Guide</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium">Style Guide Name</Label>
                      <Input
                        value={templateName}
                        onChange={(e) => setTemplateName(e.target.value)}
                        placeholder="Enter style guide name"
                        className="mt-1 h-8 rounded-md"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Preview</Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded-md text-xs text-gray-600 max-h-20 overflow-y-auto">
                        {data.styleGuidePrompt.substring(0, 200)}...
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowSaveDialog(false)} className="h-8 rounded-md">
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSaveTemplate}
                        disabled={!templateName.trim() || data.styleGuidePrompt.length > 20000}
                        className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
                      >
                        Save Style Guide
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <div className={`text-xs flex items-center ${
                data.styleGuidePrompt.length > 20000 
                  ? 'text-red-500' 
                  : data.styleGuidePrompt.length > 15000 
                    ? 'text-yellow-600' 
                    : 'text-gray-500'
              }`}>
                {data.styleGuidePrompt.length} characters
                {data.styleGuidePrompt.length > 20000 && ' (Limit exceeded)'}
                {data.styleGuidePrompt.length > 15000 && data.styleGuidePrompt.length <= 20000 && ' (Approaching limit)'}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
