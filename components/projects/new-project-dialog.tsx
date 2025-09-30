"use client"

import type * as React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {  Plus } from "lucide-react"
import { MultiSelect } from "@/components/ui/multi-select" // Adjust the import path as necessary
import { getLanguages, Language } from '@/services/langService'
// import { createProject } from '@/services/projectService' // Adjust the import path as necessary
import { useCreateProject } from '@/reactQuery/hooks/useCreateProject'
import { getClients, Client } from '@/services/clientService' // Adjust the import path as necessary

import { successNotify , errorNotify} from "@/components/CustomToaster" // Adjust the import path as necessary

// import { PROJECT_STATUS } from "@/constants/projects" // Adjust the import path as necessary

interface NewProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewProjectDialog({ open, onOpenChange }: NewProjectDialogProps) {

  const [languages, setLanguages] = useState<Language[]>([])
  const [clients, setClients] = useState<Client[]>([])

  // Fetch languages when the dialog opens
    const fetchLanguages = async () => {
      try {
        const langData = await getLanguages() // Replace with actual token or auth method
        // console.debug(langData)
        setLanguages(langData?.data)
      } catch (error) {
        console.error("Error fetching languages:", error)
      }
    }


  // Fetch Clients when the dialog opens
  const fetchClients = async () => {
    try {
      const clientData = await getClients() // Replace with actual token or auth method
      // console.debug(clientData)

      setClients(clientData?.data)
    } catch (error) {
      console.error("Error fetching clients:", error)
    }
  }


  useEffect(() => {
    fetchLanguages()
    fetchClients()
  }, [])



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
          successNotify(`Project ${formData.name} created successfully`);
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
          errorNotify(msg);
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
                  className="flex w-full rounded-md border bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 h-7 text-xs border-gray-200 focus:border-transparent"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client" className="text-sm font-medium text-gray-700">
                  Client *
                </Label>
                <Select
                  value={formData.client}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, client: value }))}
                  required
                >
                  <SelectTrigger className="border-gray-300 focus:border-transparent focus:ring-2 focus:ring-green-500 h-7 text-xs">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id.toString()}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  <SelectTrigger className="border-gray-300 focus:border-transparent focus:ring-2 focus:ring-green-500">
                    <SelectValue placeholder="Select source language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((option) => (
                      <SelectItem key={option.id} value={option.id.toString()}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="target-languages" className="text-sm font-medium text-gray-700">Target Languages *</Label>
                <MultiSelect
                  id="target-languages"
                  className="min-w-0 w-full h-7 min-h-[28px] text-xs border-gray-200 focus:border-transparent focus:ring-2 focus:ring-green-500"
                  options={languages.map((lang) => ({
                    value: lang.id.toString(),
                    label: lang.name,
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
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isCreating || !isFormValid}
              className="bg-[#00A875] hover:bg-[#00A875]/90"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
