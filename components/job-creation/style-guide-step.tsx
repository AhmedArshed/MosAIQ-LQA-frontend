"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Upload, FileText, X, Sparkles, Save } from "lucide-react"
import { uploadDocument, createStyleGuide } from "@/services/jobService"
import { getProjectStyleGuideTemplates } from "@/services/projectService"

interface StyleGuideStepProps {
  data: {
    files: File[]
    styleGuidePrompt: string
    selectedTemplate: string
    isGenerating: boolean
  }
  onChange: (data: any) => void
  jobId : number
}

// Mock saved templates
const mockTemplates = [
  {
    id: "1",
    name: "Corporate Formal",
    prompt:
      "Use formal, professional tone. Avoid contractions. Use third person perspective. Maintain consistent terminology for technical terms. Follow AP style guide for punctuation and capitalization.",
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Marketing Casual",
    prompt:
      "Use conversational, friendly tone. Include contractions where natural. Use active voice. Keep sentences concise and engaging. Use brand-specific terminology consistently.",
    createdAt: "2024-01-10",
  },
  {
    id: "3",
    name: "Technical Documentation",
    prompt:
      "Use clear, precise language. Define technical terms on first use. Use numbered lists for procedures. Maintain consistent formatting. Use imperative mood for instructions.",
    createdAt: "2024-01-05",
  },
]

export function StyleGuideStep({ jobId, data, onChange, projectId }: StyleGuideStepProps & { projectId?: number }) {
  const [dragActive, setDragActive] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [templateName, setTemplateName] = useState("")
  const [savedTemplates, setSavedTemplates] = useState(mockTemplates)

  useEffect(() => {
    async function fetchTemplates() {
      if (!projectId) return
      try {
        const res = await getProjectStyleGuideTemplates(projectId)
        // Map API response to template format
        const mapTemplate = (t: any) => ({
          id: String(t.id),
          name: t.name,
          prompt: t.prompt || t.text || "",
          createdAt: t.createdAt || t.created_at || new Date().toISOString().split("T")[0]
        })
        if (Array.isArray(res)) {
          setSavedTemplates(res.map(mapTemplate))
        } else if (Array.isArray(res?.data)) {
          setSavedTemplates(res.data.map(mapTemplate))
        }
      } catch (err) {
        setSavedTemplates(mockTemplates)
      }
    }
    fetchTemplates()
  }, [projectId])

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

  const handleFileSelect = async (newFiles: File[]) => {
    // Only allow supported file types
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ];
    const filteredFiles = newFiles.filter(f => allowedTypes.includes(f.type));
    if (filteredFiles.length === 0) return;

    // Upload each file and create style guide for each
    const uploadedFiles: File[] = [];
    for (const file of filteredFiles) {
      try {
        const uploadRes = await uploadDocument(file);
        const fileId = uploadRes?.data?.id || uploadRes?.id;
        if (fileId && jobId) {
          await createStyleGuide(jobId, {
            name: file.name,
            file: fileId,
            src: "upload"
          });
        }
        uploadedFiles.push(file);
      } catch (err) {
        // Optionally handle upload error per file
      }
    }
    const updatedFiles = [...data.files, ...uploadedFiles];
    onChange({
      ...data,
      files: updatedFiles,
    })
  }

  const removeFile = (index: number) => {
    const updatedFiles = data.files.filter((_, i) => i !== index)
    onChange({
      ...data,
      files: updatedFiles,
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

    // Call createStyleGuide with text payload
    try {
      await createStyleGuide(jobId, {
        src: "text",
        text: data.styleGuidePrompt,
        name: templateName
      })
    } catch (err) {
      // Optionally handle error
    }

    const newTemplate = {
      id: Date.now().toString(),
      name: templateName,
      prompt: data.styleGuidePrompt,
      createdAt: new Date().toISOString().split("T")[0],
    }

    setSavedTemplates([newTemplate, ...savedTemplates])
    setTemplateName("")
    setShowSaveDialog(false)
  }

  const handleSelectTemplate = async (templateId: string) => {
    const template = savedTemplates.find((t) => t.id === templateId)
    if (template) {
      onChange({
        ...data,
        selectedTemplate: templateId,
        styleGuidePrompt: template.prompt,
      })
      // Call createStyleGuide with template payload
      try {
        await createStyleGuide(jobId, {
          src: "template",
          style_guide: Number(templateId)
        })
      } catch (err) {
        // Optionally handle error
      }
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
          <CardTitle className="text-base">Use Saved Template</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label className="text-sm font-medium">Select Template (Optional)</Label>
            <Select value={data.selectedTemplate} onValueChange={handleSelectTemplate}>
              <SelectTrigger className="mt-1 h-8 rounded-md">
                <SelectValue placeholder="Choose a saved style guide template" />
              </SelectTrigger>
              <SelectContent>
                {savedTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{template.name}</span>
                      <span className="text-xs text-gray-500">Created: {template.createdAt}</span>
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
          <div
            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
              dragActive ? "border-[#35b083] bg-[#35b083]/5" : "border-gray-300"
            }`}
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
                  type="file"
                  className="hidden"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => e.target.files && handleFileSelect(Array.from(e.target.files))}
                />
              </label>
            </p>
            <p className="text-xs text-gray-500">Supported: PDF, DOC, DOCX, TXT</p>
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

          {/* {data.files.length > 0 && (
            <Button
              onClick={handleSummarizeByAI}
              disabled={data.isGenerating}
              className="w-full bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
            >
              {data.isGenerating ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 mr-2" />
                  Summarize by AI
                </>
              )}
            </Button>
          )} */}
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
              Provide detailed instructions about tone, style, terminology, and formatting requirements.
            </p>
          </div>

          {data.styleGuidePrompt.trim() && (
            <div className="flex gap-2">
              <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 text-xs rounded-md bg-transparent">
                    <Save className="w-3 h-3 mr-1" />
                    Save as Template
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Save Style Guide Template</DialogTitle>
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
                        disabled={!templateName.trim()}
                        className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
                      >
                        Save Template
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <div className="text-xs text-gray-500 flex items-center">{data.styleGuidePrompt.length} characters</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
