export interface VendorUser {
  id: number
  email: string
  first_name: string
  last_name: string
}

export interface LanguageSpecialization {
  id: number
  name: string
  code: string
}

export interface Vendor {
  id: number
  display_id: string
  user: VendorUser
  locale: string
  status: string
  rating: string
  language_specializations: LanguageSpecialization[]
  projectsCount?: number // Optional field for projects count
}

export interface VendorResponse {
  vendors: Vendor[]
}

// Helper type for vendor status
export type VendorStatus = 'Active' | 'Inactive' | 'Suspended'

// Helper function to get full name
export function getVendorFullName(vendor: Vendor): string {
  return `${vendor.user.first_name} ${vendor.user.last_name}`.trim()
}

// Helper function to get language codes as array
export function getVendorLanguageCodes(vendor: Vendor): string[] {
  return vendor.language_specializations.map(lang => lang.code)
}


export function getVendorEmail(vendor: Vendor): string {
  return vendor.user.email
}