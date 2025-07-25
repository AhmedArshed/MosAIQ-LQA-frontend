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
import { X, AlertCircle, Loader2 } from "lucide-react"

import { User } from "@/types/user.types"
import { createManagerUser , createClientUser, createVendorUser } from "@/services/userService"
import { getLanguages } from "@/services/langService"
import { getErrorMessage } from "@/lib/errorUtils"
import type { ManagerUserPayload } from "@/types/user.types"
import { successNotify } from "@/components/CustomToaster" // Adjust the import path as necessary

interface FormData {
  name: string
  email: string
  password: string
  role: "manager" | "translator" | "admin" | "editor" | "client" | "vendor"
  languages?: string[]
  speciality?: string
  industry?: string
  language_specializations?: number[]
  locale?: string
}

interface UserFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (user: User) => void
  user?: User | null
}

const availableLanguages = [
  { code: "en", name: "English" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "es", name: "Spanish" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
  { code: "ru", name: "Russian" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "nl", name: "Dutch" },
  { code: "sv", name: "Swedish" },
  { code: "da", name: "Danish" },
  { code: "no", name: "Norwegian" },
]

// Locale options for vendors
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

const specialities = [
  "Technical",
  "Legal",
  "Medical",
  "Marketing",
  "Financial",
  "Academic",
  "Literary",
  "Automotive",
  "Gaming",
  "E-commerce",
]

const industries = [
  "Technology",
  "Healthcare",
  "Finance",
  "Manufacturing",
  "Education",
  "Retail",
  "Real Estate",
  "Automotive",
  "Media & Entertainment",
  "Telecommunications",
  "Energy",
  "Agriculture",
  "Construction",
  "Transportation",
  "Government",
  "Non-profit",
  "Consulting",
  "Legal Services",
  "Insurance",
  "Travel & Tourism",
]

export function UserForm({ isOpen, onClose, onSubmit, user }: UserFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: user?.first_name || "",
    email: user?.email || "",
    password: "",
    role: "manager",
    languages: [],
    speciality: "",
    industry: "",
    language_specializations: [],
    locale: "",
  })

  // API state management
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [availableLanguageSpecializations, setAvailableLanguageSpecializations] = useState<Array<{id: number, name: string, code: string}>>([])
  const [isLoadingLanguages, setIsLoadingLanguages] = useState(false)

  // Fetch available languages when component mounts or when vendor role is selected
  useEffect(() => {
    if (formData.role === "vendor") {
      const fetchLanguages = async () => {
        setIsLoadingLanguages(true)
        try {
          const response = await getLanguages()
          setAvailableLanguageSpecializations(response.data || [])
        } catch (error) {
          console.error("Failed to fetch languages:", error)
          // Fallback to empty array if API fails
          setAvailableLanguageSpecializations([])
        } finally {
          setIsLoadingLanguages(false)
        }
      }
      
      fetchLanguages()
    }
  }, [formData.role])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    setIsSubmitting(true)

    try {
      if (formData.name && formData.email && formData.role) {
        // If creating a manager user, use API
        if (formData.role === "manager" && !user) {
          const managerPayload: ManagerUserPayload = {
            display_name: formData.name,
            email: formData.email,
            password: formData.password || "" // Note: API has typo "passwod"
          }
          
          await createManagerUser(managerPayload)
          // Success - show notification and close the form
          successNotify("Manager user created successfully!")
          handleClose()
          window.location.reload() // Reload to reflect changes
        } else if (formData.role === "client" && !user) {
          const clientPayload = {
            display_name: formData.name,
            email: formData.email,
            password: formData.password || "",
            industry: formData.industry || ""
          }
          
          await createClientUser(clientPayload)
          // Success - show notification and close the form
          successNotify("Client user created successfully!")
          handleClose()
          window.location.reload() // Reload to reflect changes
        } else if (formData.role === "vendor" && !user) {
          const vendorPayload = {
            display_name: formData.name,
            email: formData.email,
            password: formData.password || "",
            locale: formData.locale || "",
            language_specializations: formData.language_specializations || []
          }
          
          await createVendorUser(vendorPayload)
          // Success - show notification and close the form
          successNotify("Vendor user created successfully!")
          handleClose()
          window.location.reload() // Reload to reflect changes
        } else {
          // For other roles or editing, this needs to be implemented
          console.log("Form submission not yet implemented for role:", formData.role)
          handleClose()
        }
      }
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
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "manager",
      languages: [],
      speciality: "",
      industry: "",
      language_specializations: [],
      locale: "",
    })
    setSubmitError(null) // Clear error when closing
    onClose()
  }

  const handleLanguageToggle = (languageCode: string) => {
    const updatedLanguages = formData.languages?.includes(languageCode)
      ? formData.languages.filter((lang) => lang !== languageCode)
      : [...(formData.languages || []), languageCode]

    setFormData({ ...formData, languages: updatedLanguages })
  }

  const removeLanguage = (languageCode: string) => {
    setFormData({
      ...formData,
      languages: formData.languages?.filter((lang) => lang !== languageCode) || [],
    })
  }

  const getLanguageName = (code: string) => {
    return availableLanguages.find((lang) => lang.code === code)?.name || code
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "manager":
        return "Manager"
      case "translator":
        return "Translator"
      case "admin":
        return "Admin"
      case "editor":
        return "Editor"
      default:
        return role
    }
  }

  const needsLanguages = formData.role === "translator"
  const needsSpeciality = formData.role === "translator"
  const needsVendorSpecializations = formData.role === "vendor"
  const needsLocale = formData.role === "vendor"

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{user ? "Edit User" : "Add New User"}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto pr-2">
          <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="whitespace-pre-line">
                  {submitError}
                </AlertDescription>
              </Alert>
            )}
          
          <div>
            <Label htmlFor="name" className="text-sm font-medium">
              Full Name *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter full name"
              className="mt-1 h-8 rounded-md"
              required
            />
          </div>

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


          <div>
            <Label htmlFor="password" className="text-sm font-medium">
              Password
            </Label>
            <Input
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter password"
              className="mt-1 h-8 rounded-md"
              required
              type="password"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Role *</Label>
            <Select
              value={formData.role}
              onValueChange={(value: "manager" | "translator" | "admin" | "editor" | "client" | "vendor") =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger className="mt-1 h-8 rounded-md">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manager">Manager</SelectItem>
                {/* <SelectItem value="translator">Translator</SelectItem> */}
                {/* <SelectItem value="admin">Admin</SelectItem> */}
                {/* <SelectItem value="editor">Editor</SelectItem> */}
                <SelectItem value="client">Client</SelectItem>
                <SelectItem value="vendor">Vendor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.role === "client" && (
            <div>
              <Label className="text-sm font-medium">
                Industry *
              </Label>
              <Select
                value={formData.industry || ""}
                onValueChange={(value) => setFormData({ ...formData, industry: value })}
              >
                <SelectTrigger className="mt-1 h-8 rounded-md">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {industries.map((industry) => (
                    <SelectItem key={industry} value={industry}>
                      {industry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {needsLocale && (
            <div>
              <Label className="text-sm font-medium">
                Locale *
              </Label>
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
          )}

          {needsVendorSpecializations && (
            <div>
              <Label className="text-sm font-medium">Language Specializations * (Select multiple)</Label>
              {isLoadingLanguages ? (
                <div className="mt-2 flex items-center justify-center p-4 border rounded-md">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  <span className="text-sm text-gray-500">Loading languages...</span>
                </div>
              ) : (
                <div className="mt-2 max-h-32 overflow-y-auto border rounded-md p-2">
                  <div className="grid grid-cols-2 gap-2">
                    {availableLanguageSpecializations.map((lang) => (
                      <div key={lang.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`spec-${lang.id}`}
                          checked={formData.language_specializations?.includes(lang.id) || false}
                          onCheckedChange={(checked) => {
                            const current = formData.language_specializations || []
                            const updated = checked 
                              ? [...current, lang.id]
                              : current.filter(id => id !== lang.id)
                            setFormData({ ...formData, language_specializations: updated })
                          }}
                        />
                        <Label htmlFor={`spec-${lang.id}`} className="text-sm cursor-pointer">
                          {lang.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {formData.language_specializations && formData.language_specializations.length > 0 && (
                <div className="mt-2">
                  <Label className="text-xs text-gray-500">Selected Specializations:</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {formData.language_specializations.map((langId) => {
                      const lang = availableLanguageSpecializations.find(l => l.id === langId)
                      return lang ? (
                        <Badge
                          key={langId}
                          variant="secondary"
                          className="bg-[#35b083]/10 text-[#35b083] text-xs h-5 px-2 rounded-md flex items-center gap-1"
                        >
                          {lang.name}
                          <button 
                            type="button" 
                            onClick={() => {
                              const updated = formData.language_specializations?.filter(id => id !== langId) || []
                              setFormData({ ...formData, language_specializations: updated })
                            }} 
                            className="hover:text-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ) : null
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {needsSpeciality && (
            <div>
              <Label className="text-sm font-medium">Speciality</Label>
              <Select
                value={formData.speciality}
                onValueChange={(value) => setFormData({ ...formData, speciality: value })}
              >
                <SelectTrigger className="mt-1 h-8 rounded-md">
                  <SelectValue placeholder="Select speciality" />
                </SelectTrigger>
                <SelectContent>
                  {specialities.map((speciality) => (
                    <SelectItem key={speciality} value={speciality}>
                      {speciality}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {needsLanguages && (
            <div>
              <Label className="text-sm font-medium">Languages * (Select multiple)</Label>
              <div className="mt-2 max-h-32 overflow-y-auto border rounded-md p-2">
                <div className="grid grid-cols-2 gap-2">
                  {availableLanguages.map((language) => (
                    <div key={language.code} className="flex items-center space-x-2">
                      <Checkbox
                        id={language.code}
                        checked={formData.languages?.includes(language.code) || false}
                        onCheckedChange={() => handleLanguageToggle(language.code)}
                      />
                      <Label htmlFor={language.code} className="text-sm cursor-pointer">
                        {language.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {formData.languages && formData.languages.length > 0 && (
                <div className="mt-2">
                  <Label className="text-xs text-gray-500">Selected Languages:</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {formData.languages.map((langCode) => (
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
          )}
          </form>
        </div>
        
        <div className="flex justify-end gap-2 pt-4 border-t flex-shrink-0">
          <Button type="button" variant="outline" onClick={handleClose} className="h-8 rounded-md bg-transparent">
            Cancel
          </Button>
          <Button
            type="submit"
            form="user-form"
            className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
            disabled={
              isSubmitting ||
              !formData.name ||
              !formData.email ||
              !formData.password ||
              !formData.role ||
              (formData.role === "client" && !formData.industry) ||
              (formData.role === "vendor" && (!formData.locale || !formData.language_specializations || formData.language_specializations.length === 0)) ||
              (needsLanguages && (!formData.languages || formData.languages.length === 0))
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                {user ? "Updating..." : "Adding..."}
              </>
            ) : (
              user ? "Update User" : "Add User"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
