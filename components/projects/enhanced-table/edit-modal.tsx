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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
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
  const [sourceLanguageOpen, setSourceLanguageOpen] = useState(false)
  const [sourceLanguageSearch, setSourceLanguageSearch] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    sourceLanguage: "",
    targetLanguages: [] as string[],
  })

  // Fetch languages when modal opens
  const fetchLanguages = async (searchQuery = "") => {
    try {
      setIsSearching(true)
      const langData = await getLanguages(searchQuery)
      setLanguages(langData?.data || [])
    } catch (error) {
      console.error("Error fetching languages:", error)
    } finally {
      setIsSearching(false)
    }
  }

  // Search languages with debounce
  const searchLanguages = async (searchQuery: string) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    const timeout = setTimeout(() => {
      fetchLanguages(searchQuery)
    }, 300)
    setSearchTimeout(timeout)
  }

  // Fetch project details when modal opens
  const fetchProjectDetails = async () => {
    if (!data?.id) return
    
    setIsLoading(true)
    try {
      const response = await getProjectDetails(Number(data.id))
      if (response.success && response.data) {
        const project = response.data
        const sourceLangId = project.source_languages?.[0]?.id?.toString() || ""
        console.log('Setting form data:', {
          name: project.project_name,
          sourceLanguage: sourceLangId,
          targetLanguages: project.target_languages?.map(lang => lang.id.toString()) || []
        })
        setFormData({
          name: project.project_name || "",
          sourceLanguage: sourceLangId,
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
    
    const loadData = async () => {
      // First fetch languages
      await fetchLanguages("")
      // Then fetch project details
      await fetchProjectDetails()
    }
    
    loadData()
  }, [isOpen, data?.id])

  // Re-set form data when languages are loaded (in case form data was set before languages were available)
  useEffect(() => {
    if (languages.length > 0 && formData.sourceLanguage && !languages.find(lang => lang.id.toString() === formData.sourceLanguage)) {
      console.log('Languages loaded, re-setting form data if needed')
      // This will trigger a re-render with the correct language display
    }
  }, [languages.length, formData.sourceLanguage])

  // Debug target languages
  useEffect(() => {
    console.log('Target languages display:', {
      formDataTargetLanguages: formData.targetLanguages,
      languagesCount: languages.length,
      optionsCount: languages.length
    })
  }, [formData.targetLanguages, languages.length])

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
                  <Popover open={sourceLanguageOpen} onOpenChange={setSourceLanguageOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={sourceLanguageOpen}
                        className="w-full justify-between h-9 text-sm rounded-md border-[#00ab7d]/30 focus:border-[#00ab7d]"
                      >
                        {formData.sourceLanguage
                          ? (() => {
                              const selectedLang = languages.find((lang) => lang.id.toString() === formData.sourceLanguage)
                              console.log('Source language display:', {
                                formDataSourceLanguage: formData.sourceLanguage,
                                languagesCount: languages.length,
                                selectedLang: selectedLang,
                                selectedLangName: selectedLang?.name
                              })
                              return selectedLang?.name || `Loading... (ID: ${formData.sourceLanguage})`
                            })()
                          : "Select source language"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" style={{ zIndex: 9999 }}>
                      <Command shouldFilter={false}>
                        <CommandInput 
                          placeholder="Search source language..." 
                          className="h-9" 
                          value={sourceLanguageSearch}
                          onValueChange={(value) => {
                            setSourceLanguageSearch(value)
                            searchLanguages(value)
                          }}
                        />
                        <CommandList className="max-h-[300px] overflow-y-auto" style={{ maxHeight: '300px' }}>
                          <CommandEmpty>
                            {isSearching ? "Searching..." : "No language found."}
                          </CommandEmpty>
                          <CommandGroup>
                            {languages.map((lang) => (
                              <CommandItem
                                key={lang.id}
                                value={lang.name}
                                onSelect={() => {
                                  setFormData((prev) => ({ ...prev, sourceLanguage: lang.id.toString() }))
                                  setSourceLanguageOpen(false)
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.sourceLanguage === lang.id.toString() ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                <div className="flex items-center gap-2">
                                  <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-mono">
                                    {lang.code.toUpperCase()}
                                  </span>
                                  {lang.name}
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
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
                    onChange={(selected) => {
                      console.log('Target languages changed:', selected)
                      setFormData((prev) => ({ ...prev, targetLanguages: selected }))
                    }}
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