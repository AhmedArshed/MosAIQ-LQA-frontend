"use client"

import type * as React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { MultiSelect } from "@/components/ui/multi-select" // Adjust the import path as necessary
import { getLanguages, Language } from '@/services/langService'
// import { createProject } from '@/services/projectService' // Adjust the import path as necessary
import { useCreateProject } from '@/reactQuery/hooks/useCreateProject'
import { getClients, Client } from '@/services/clientService' // Adjust the import path as necessary
import { toast } from 'sonner'

// import { PROJECT_STATUS } from "@/constants/projects" // Adjust the import path as necessary

interface NewProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  existingProjects?: Array<{ name: string }>
}

export function NewProjectDialog({ open, onOpenChange, existingProjects = [] }: NewProjectDialogProps) {

  const [languages, setLanguages] = useState<Language[]>([])
  const [targetLanguages, setTargetLanguages] = useState<Language[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [sourceLanguageOpen, setSourceLanguageOpen] = useState(false)
  const [targetLanguageOpen, setTargetLanguageOpen] = useState(false)
  const [clientOpen, setClientOpen] = useState(false)
  const [sourceLanguageSearch, setSourceLanguageSearch] = useState("")
  const [targetLanguageSearch, setTargetLanguageSearch] = useState("")
  const [clientSearch, setClientSearch] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null)

  // Fetch languages with search
  const fetchLanguages = async (searchQuery = "", type: 'source' | 'target' = 'source') => {
    try {
      setIsSearching(true)
      const langData = await getLanguages(searchQuery)
      if (type === 'source') {
        setLanguages(langData?.data || [])
      } else {
        setTargetLanguages(langData?.data || [])
      }
    } catch (error) {
      console.error("Error fetching languages:", error)
      if (type === 'source') {
        setLanguages([])
      } else {
        setTargetLanguages([])
      }
    } finally {
      setIsSearching(false)
    }
  }

  // Search languages with debounce
  const searchLanguages = async (searchQuery: string, type: 'source' | 'target') => {
    if (type === 'source') {
      setSourceLanguageSearch(searchQuery)
    } else {
      setTargetLanguageSearch(searchQuery)
    }
    
    // Clear existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    
    // Set new timeout
    const timeout = setTimeout(() => {
      fetchLanguages(searchQuery, type)
    }, 300)
    
    setSearchTimeout(timeout)
  }

  const searchClients = async (searchQuery: string) => {
    setClientSearch(searchQuery)
    
    // Clear existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }
    
    // Set new timeout
    const timeout = setTimeout(() => {
      fetchClients(searchQuery)
    }, 300)
    
    setSearchTimeout(timeout)
  }


  // Fetch Clients with search
  const fetchClients = async (searchQuery = "") => {
    try {
      setIsSearching(true)
      const clientData = await getClients(searchQuery)
      if (clientData?.data) {
        setClients(clientData?.data)
      }
    } catch (error) {
      console.error("Error fetching clients:", error)
    } finally {
      setIsSearching(false)
    }
  }


  useEffect(() => {
    if (!open) return
    // Lazy-load only when modal opens
    if (languages.length === 0) fetchLanguages("", 'source')
    if (targetLanguages.length === 0) fetchLanguages("", 'target')
    if (clients.length === 0) fetchClients("")
  }, [open])



  const {
    mutate: createProjectMutation,
    isLoading: isCreating,
    isError: isCreateError,
    error: createError,
    isSuccess: isCreateSuccess,
    reset: resetCreateProject,
  } = useCreateProject();

  // const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    // description: "",
    client: "",
    sourceLanguage: "",
    targetLanguages: [] as string[],
    // priority: "medium",
    // deadline: "",
  })
  // const [files, setFiles] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for duplicate project name
    const isDuplicate = existingProjects.some(project => 
      project?.name?.toLowerCase()?.trim() === formData.name?.toLowerCase()?.trim()
    );
    
    if (isDuplicate) {
      toast.error(`A project with the name "${formData.name}" already exists. Please choose a different name.`);
      return;
    }
    
    setIsSubmitting(true);

    createProjectMutation(
      {
        project_name: formData.name,
        client: parseInt(formData.client),
        source_languages: [parseInt(formData.sourceLanguage)],
        target_languages: formData.targetLanguages.map((lang) => parseInt(lang)),
        status: "active",
      },
      {
        onSuccess: (response) => {
          toast.success(`Project ${formData.name} created successfully`);
          setFormData({
            name: "",
            client: "",
            sourceLanguage: "",
            targetLanguages: [],
          });
          onOpenChange(false);
        },
        onError: (error: any) => {
          const msg =
            error?.payload?.detail ||
            error?.payload?.message ||
            error?.message ||
            "Failed to create project. Please try again.";
          toast.error(msg);
          console.error("Project creation error:", {
            message: error?.message,
            status: error?.status,
            payload: error?.payload,
          });
        },
        onSettled: () => {
          setIsSubmitting(false);
        },
      }
    );
  };


  // const languageOptions = languages.map((lang) => ({
  //   value: lang.value,
  //   label: lang.label,
  // }))

  const isFormValid = formData.name && formData.client && formData.sourceLanguage && formData.targetLanguages.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">Create New Project</DialogTitle>
        </DialogHeader>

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
                  className="h-9 text-sm rounded-md border-[#00ab7d]/30 focus:border-[#00ab7d]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client" className="text-sm font-medium text-gray-700">
                  Client *
                </Label>
                <Popover open={clientOpen} onOpenChange={setClientOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={clientOpen}
                      className="w-full justify-between border-[#00ab7d]/30 focus:border-[#00ab7d] h-9 text-sm rounded-md"
                    >
                      {formData.client
                        ? clients.find((client) => client.id.toString() === formData.client)?.name
                        : "Select client..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 max-h-[360px] overflow-y-auto" style={{ zIndex: 9999 }}>
                    <Command shouldFilter={false}>
                      <CommandInput
                        placeholder="Search clients..."
                        value={clientSearch}
                        onValueChange={searchClients}
                        className="h-9"
                      />
                      <CommandList className="max-h-[300px] overflow-y-auto">
                        <CommandEmpty>No clients found.</CommandEmpty>
                        <CommandGroup>
                          {clients.map((client) => (
                            <CommandItem
                              key={client.id}
                              value={client.name}
                              onSelect={() => {
                                setFormData((prev) => ({ ...prev, client: client.id.toString() }))
                                setClientOpen(false)
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formData.client === client.id.toString() ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {client.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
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
                        ? languages.find((lang) => lang.id.toString() === formData.sourceLanguage)?.name || "Select source language"
                        : "Select source language"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 max-h-[360px] overflow-y-auto" style={{ zIndex: 9999 }}>
                    <Command shouldFilter={false}>
                      <CommandInput 
                        placeholder="Search source language..." 
                        className="h-9" 
                        value={sourceLanguageSearch}
                        onValueChange={(value) => searchLanguages(value, 'source')}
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
                  className="min-w-0 w-full min-h-[36px] h-auto text-sm rounded-md border-[#00ab7d]/30 focus:border-[#00ab7d]"
                  options={targetLanguages.map((lang) => ({
                    value: lang.id.toString(),
                    label: (
                      <div className="flex items-center gap-2">
                        <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-mono">
                          {lang.code.toUpperCase()}
                        </span>
                        {lang.name}
                      </div>
                    ),
                  }))}
                  value={formData.targetLanguages}
                  onChange={(selected) => setFormData((prev) => ({ ...prev, targetLanguages: selected }))}
                  placeholder="Select target languages"
                  onSearch={(value) => searchLanguages(value, 'target')}
                  searchValue={targetLanguageSearch}
                />
              </div>
            </div>
          </div>

          


          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isCreating || !isFormValid}
              className="bg-[#00ab7d] hover:bg-[#00ab7d]/90"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  Creating...
                </>
              ) : (
                <>Create Project</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
