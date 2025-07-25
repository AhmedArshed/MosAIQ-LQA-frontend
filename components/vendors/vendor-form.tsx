"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { X, AlertCircle, Loader2 } from "lucide-react"
import { getLanguages, type Language } from "@/services/langService"
import { getErrorMessage } from "@/lib/errorUtils"
import { LocaleCodeEnum } from "@/types/locale"
// import { LocaleSelect } from "@/components/ui/locale-select"
import { createVendorUser } from "@/services/userService"  // Adjust the import to your service location

import { VendorUserPayload } from "@/types/user.types"

import { successNotify } from "../CustomToaster"

// interface Vendor {
//   id?: string
//   display_name: string
//   email: string
//   password: string
//   language_specializations: number[]
//   localStatus: "local" | "remote" | "hybrid"
//   locale?: string // Optional locale field
// }




interface VendorFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (vendor: VendorUserPayload) => void
  vendor?: VendorUserPayload | null
}

const localeOptions = [
  { code: "en_US", name: "English (United States)" },
  { code: "en_GB", name: "English (United Kingdom)" },
  { code: "fr_FR", name: "French (France)" },
  { code: "de_DE", name: "German (Germany)" },
  { code: "es_ES", name: "Spanish (Spain)" },
  { code: "it_IT", name: "Italian (Italy)" },
  { code: "pt_BR", name: "Portuguese (Brazil)" },
  { code: "ja_JP", name: "Japanese (Japan)" },
  { code: "ko_KR", name: "Korean (Korea)" },
  { code: "zh_CN", name: "Chinese (China)" },
]

export function VendorForm({ isOpen, onClose, onSubmit, vendor }: VendorFormProps) {
  const [formData, setFormData] = useState<VendorUserPayload>({
    display_name: vendor?.display_name || "",
    email: vendor?.email || "",
    password: "", // Initialize password as empty
    language_specializations: vendor?.language_specializations || [],
    // localStatus: vendor?.localStatus || "remote",
    locale: vendor?.locale || LocaleCodeEnum.EN_US, // Default to English (US)
  })

  // API state management
  const [availableLanguages, setAvailableLanguages] = useState<Language[]>([])
  const [isLoadingLanguages, setIsLoadingLanguages] = useState(false)
  const [languageError, setLanguageError] = useState<string | null>(null)

  // Error handling for submission
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Fetch languages when component mounts or dialog opens
  useEffect(() => {
    if (isOpen) {
      fetchLanguages()
    }
  }, [isOpen])

  const fetchLanguages = async () => {
    setIsLoadingLanguages(true)
    setLanguageError(null)
    
    try {
      const languages = await getLanguages()
      setAvailableLanguages(languages?.data || [])
    } catch (error) {
      const errorMessage = getErrorMessage(error)
      setLanguageError(errorMessage)
    } finally {
      setIsLoadingLanguages(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.display_name && formData.email && formData.password && formData.language_specializations.length > 0) {
      try {
        const response = await createVendorUser(formData) // API call to create vendor
        // Handle successful vendor creation
        onSubmit({ ...formData }) // Optionally pass the new vendor data back to the parent

        successNotify("Vendor created successfully")
        handleClose() // Close the form dialog
      } catch (error) {
        let userFriendlyMessage = "An unexpected error occurred. Please try again."
              
              // Parse API error response structure
              if (error && typeof error === 'object') {
                const errorObj = error as any
                
                // Handle the new API response format
                if (errorObj?.payload?.error) {
                  const errorDetails = errorObj.payload.error.details
                  const errorMessage = errorObj.payload.message
                  
                  // Handle missing fields validation
                  if (errorDetails?.missing_fields && Array.isArray(errorDetails.missing_fields)) {
                    const missingFields = errorDetails.missing_fields.join(', ')
                    userFriendlyMessage = `❌ Missing Required Fields\n\nPlease fill in the following required fields: ${missingFields}`
                  }
                  // Handle field-specific validation errors
                  else if (errorDetails?.email && Array.isArray(errorDetails.email)) {
                    const emailError = errorDetails.email[0]
                    if (emailError.toLowerCase().includes('already exists')) {
                      userFriendlyMessage = "❌ Email Already Registered\n\nThis email address is already in use. Please try with a different email address."
                    } else {
                      userFriendlyMessage = `❌ Email Error\n\n${emailError}`
                    }
                  } else if (errorDetails?.password && Array.isArray(errorDetails.password)) {
                    userFriendlyMessage = `❌ Password Error\n\n${errorDetails.password[0]}`
                  } else if (errorDetails?.display_name && Array.isArray(errorDetails.display_name)) {
                    userFriendlyMessage = `❌ Name Error\n\n${errorDetails.display_name[0]}`
                  } else if (errorDetails?.industry && Array.isArray(errorDetails.industry)) {
                    userFriendlyMessage = `❌ Industry Error\n\n${errorDetails.industry[0]}`
                  }
                  // Handle general validation errors
                  else if (errorMessage) {
                    userFriendlyMessage = `❌ Registration Failed\n\n${errorMessage}`
                  }
                }
                // Fallback for old error format or different structure
                else if (errorObj?.payload?.data) {
                  const errorData = errorObj.payload.data
                  
                  if (errorData.email && Array.isArray(errorData.email)) {
                    const emailError = errorData.email[0]
                    if (emailError.includes('already exists')) {
                      userFriendlyMessage = "❌ Email Already Registered\n\nThis email address is already in use. Please try with a different email address."
                    } else {
                      userFriendlyMessage = `❌ Email Error\n\n${emailError}`
                    }
                  }
                }
                // Handle general error message
                else if (errorObj.message) {
                  userFriendlyMessage = `❌ Registration Failed\n\n${errorObj.message}`
                }
                // Fallback to basic error message parsing
                else {
                  const basicError = getErrorMessage(error)
                  userFriendlyMessage = `❌ Error\n\n${basicError}`
                }
              }
              
              setSubmitError(userFriendlyMessage)
        // const errorMessage = getErrorMessage(error) // Extract the error message from the response
        
        // // Handle validation errors and display missing fields
        // if (error?.status === 'error' && error?.error?.code === 'VALIDATION_ERROR') {
        //   const missingFields = error?.error?.details?.missing_fields || []
        //   const missingFieldsMessage = `Missing required fields: ${missingFields.join(', ')}`
        //   setSubmitError(missingFieldsMessage) // Show missing fields error
        // } else {
        //   setSubmitError(errorMessage) // Fallback error message
        // }
      }
    } else {
      setSubmitError('All fields are required including password.') // Basic form validation
    }
  }

  const handleClose = () => {
    setFormData({ 
      display_name: "", 
      email: "", 
      password: "",  // Reset password field
      language_specializations: [], 
      // localStatus: "remote",
      locale: LocaleCodeEnum.EN_US 
    })
    setLanguageError(null) // Clear any error messages when closing
    setSubmitError(null) // Clear submission errors when closing
    onClose()
  }

  const handleLanguageToggle = (languageId: number) => {
    const updatedLanguages = formData.language_specializations.includes(languageId)
      ? formData.language_specializations.filter((lang) => lang !== languageId)
      : [...formData.language_specializations, languageId]

    setFormData({ ...formData, language_specializations: updatedLanguages })
  }

  const removeLanguage = (languageId: number) => {
    setFormData({
      ...formData,
      language_specializations: formData.language_specializations.filter((lang) => lang !== languageId),
    })
  }

  const getLanguageName = (id: number) => {
    return availableLanguages.find((lang) => lang.id === id)?.name || id
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{vendor ? "Edit Vendor" : "Add New Vendor"}</DialogTitle>
        </DialogHeader>
        
        {/* Display error at the top */}
        {submitError && (
          <Alert className="mt-4 border-red-200 bg-red-50">
            {/* <AlertCircle className="h-4 w-4 text-red-600" /> */}
            <AlertDescription className="text-red-700">
              {submitError}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Vendor Name */}
          <div>
            <Label htmlFor="name" className="text-sm font-medium">
              Vendor Name *
            </Label>
            <Input
              id="name"
              value={formData.display_name}
              onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
              placeholder="Enter vendor name"
              className="mt-1 h-8 rounded-md"
              required
            />
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email *
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email address"
              className="mt-1 h-8 rounded-md"
              required
            />
          </div>

          {/* Password */}
          <div>
            <Label htmlFor="password" className="text-sm font-medium">
              Password *
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter password"
              className="mt-1 h-8 rounded-md"
              required
            />
          </div>

          {/* Locale */}
          <div>
            <Label className="text-sm font-medium">Locale *</Label>
            <Select
              value={formData.locale || ""}
              onValueChange={(value) => setFormData({ ...formData, locale: value })}
            >
              <SelectTrigger className="mt-1 h-8 rounded-md">
                <SelectValue placeholder="Select locale" />
              </SelectTrigger>
              <SelectContent>
                {localeOptions.map((locale) => (
                  <SelectItem key={locale.code} value={locale.code}>
                    {locale.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Languages */}
          <div>
            <Label className="text-sm font-medium">Languages * (Select multiple)</Label>
            {languageError && (
              <Alert className="mt-2 border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700">
                  {languageError}
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="ml-2 p-0 h-auto text-red-600 underline"
                    onClick={fetchLanguages}
                  >
                    Try again
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {isLoadingLanguages ? (
              <div className="mt-2 border rounded-md p-4">
                <div className="flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  <span className="text-sm text-gray-500">Loading languages...</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {[...Array(8)].map((_, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Skeleton className="h-4 w-4 rounded" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-2 max-h-32 overflow-y-auto border rounded-md p-2">
                {availableLanguages.length === 0 && !languageError ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">No languages available</p>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="mt-1 p-0 h-auto"
                      onClick={fetchLanguages}
                    >
                      Reload languages
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {availableLanguages.map((language) => (
                      <div key={language.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={String(language.id)}
                          checked={formData.language_specializations.includes(language.id)}
                          onCheckedChange={(checked) => handleLanguageToggle(language.id)}
                          disabled={isLoadingLanguages}
                        />
                        <Label htmlFor={String(language.id)} className="text-sm cursor-pointer">
                          {language.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {formData.language_specializations.length > 0 && (
              <div className="mt-2">
                <Label className="text-xs text-gray-500">Selected Languages:</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {formData.language_specializations.map((langCode) => (
                    <Badge
                      key={langCode}
                      variant="secondary"
                      className="bg-[#35b083]/10 text-[#35b083] text-xs h-5 px-2 rounded-md flex items-center gap-1"
                    >
                      {getLanguageName(langCode)}
                      <button type="button" onClick={() => removeLanguage(langCode)} className="hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="h-8 rounded-md bg-transparent">
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
              disabled={!formData.display_name || !formData.email || !formData.password || formData.language_specializations.length === 0}
            >
              {vendor ? "Update Vendor" : "Add Vendor"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
