"use client"

import type * as React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MultiSelect } from "@/components/ui/multi-select"
import { Skeleton } from "@/components/ui/skeleton"
import { getLanguages, Language } from '@/services/langService'
import { updateProject, getProjectDetails, UpdateProjectPayload } from '@/services/projectService'
import { toast } from 'sonner'

interface EditModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: any) => void
  data: any
}

export function EditModal({ isOpen, onClose, onSave, data }: EditModalProps) {
  const [languages, setLanguages] = useState<Language[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    sourceLanguage: "",
    targetLanguages: [] as string[],
  })

  // Fetch languages when modal opens
  const fetchLanguages = async () => {
    try {
      const langData = await getLanguages()
      setLanguages(langData?.data || [])
    } catch (error) {
      console.error("Error fetching languages:", error)
    }
  }

  // Fetch project details when modal opens
  const fetchProjectDetails = async () => {
    if (!data?.id) return
    
    setIsLoading(true)
    try {
      const response = await getProjectDetails(Number(data.id))
      if (response.success && response.data) {
        const project = response.data
        setFormData({
          name: project.project_name || "",
          sourceLanguage: project.source_languages?.[0]?.id?.toString() || "",
          targetLanguages: project.target_languages?.map(lang => lang.id.toString()) || [],
        })
      } else {
        toast.error(response.message || 'Failed to load project details')
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to load project details')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!isOpen) return
    fetchLanguages()
    fetchProjectDetails()
  }, [isOpen, data?.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!data?.id) return

    setIsSubmitting(true)
    try {
      const payload: UpdateProjectPayload = {
        project_name: formData.name,
        source_languages: formData.sourceLanguage ? [parseInt(formData.sourceLanguage)] : undefined,
        target_languages: formData.targetLanguages.map(lang => parseInt(lang)),
      }

      const response = await updateProject(Number(data.id), payload)
      if (response.success) {
        onSave(response.data)
        onClose()
      } else {
        toast.error(response.message || 'Failed to update project')
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update project')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormValid = formData.name && formData.sourceLanguage && formData.targetLanguages.length > 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">Edit Project</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-6">
            {/* Basic Information Skeleton */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-7 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-7 w-full" />
                </div>
              </div>
            </div>

            {/* Language Configuration Skeleton */}
            <div className="space-y-4">
              <Skeleton className="h-6 w-48" />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            </div>

            {/* Form Actions Skeleton */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <Skeleton className="h-10 w-20" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name" className="text-sm font-medium text-gray-700">
                    Project Name *
                  </Label>
                  <Input
                    id="project-name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter project name"
                    required
                    className="h-7 text-xs border-[#00ab7d]/30 focus:border-[#00ab7d]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client" className="text-sm font-medium text-gray-700">
                    Client
                  </Label>
            <Input
                    id="client"
                    value={data?.client_name || data?.client?.user_info?.display_name || (data?.client?.user_info?.first_name && data?.client?.user_info?.last_name ? `${data.client.user_info.first_name} ${data.client.user_info.last_name}` : 'N/A')}
                    disabled
                    className="h-7 text-xs border-[#00ab7d]/30 focus:border-[#00ab7d] bg-white text-gray-900"
                  />
                </div>
              </div>
            </div>

            {/* Language Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Language Configuration</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="source-language" className="text-sm font-medium text-gray-700">
                    Source Language *
                  </Label>
                  <Select
                    value={formData.sourceLanguage}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, sourceLanguage: value }))}
                    required
                  >
                    <SelectTrigger className="border-[#00ab7d]/30 focus:border-[#00ab7d]">
                      <SelectValue placeholder="Select source language" />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((option) => (
                        <SelectItem key={option.id} value={option.id.toString()}>
                          <div className="flex items-center gap-2">
                            <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-mono">
                              {option.code.toUpperCase()}
                            </span>
                            {option.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target-languages" className="text-sm font-medium text-gray-700">Target Languages *</Label>
                  <MultiSelect
                    id="target-languages"
                    className="min-w-0 w-full min-h-[36px] h-auto text-xs border-[#00ab7d]/30 focus:border-[#00ab7d]"
                    options={languages.map((lang) => ({
                      value: lang.id.toString(),
                      label: (
                        <div className="flex items-center gap-2">
                          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-mono">
                            {lang.code.toUpperCase()}
                          </span>
                          {lang.name}
                        </div>
                      ),
                    }))}
                    value={formData.targetLanguages}
                    onChange={(selected) => setFormData((prev) => ({ ...prev, targetLanguages: selected }))}
                    placeholder="Select target languages"
                  />
          </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
                disabled={isSubmitting}
                className="border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !isFormValid}
                className="bg-[#00ab7d] hover:bg-[#00ab7d]/90"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                    Updating...
                  </>
                ) : (
                  <>Update Project</>
                )}
            </Button>
          </div>
        </form>
        )}
      </DialogContent>
    </Dialog>
  )
} 