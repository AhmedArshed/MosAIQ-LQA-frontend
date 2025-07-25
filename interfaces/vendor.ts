import { LocaleCodeEnum } from '@/types/locale'

// Interfaces use PascalCase
export interface VendorUser {
  id: number
  email: string
  first_name: string
  last_name: string
  status: 'active' | 'inactive' // Added status field
  display_name: string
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
  locale: LocaleCodeEnum | string // Allow both enum and string for flexibility
  status: string
  rating: string
  language_specializations: LanguageSpecialization[]
}

export interface VendorResponse {
  vendors: Vendor[]
}

// Types use PascalCase for vendor status
export type VendorStatus = 'Active' | 'Inactive' | 'Suspended'

// Functions use camelCase
export function getVendorFullName(vendor: Vendor): string {
  // return `${vendor?.user?.first_name} ${vendor?.user?.last_name}`.trim()
  return `${vendor?.user?.display_name}`.trim()
}

export function getVendorEmail(vendor: Vendor): string {
  return vendor.user?.email
}

export function getVendorLanguageCodes(vendor: Vendor): string[] {
  return vendor.language_specializations.map(lang => lang.code)
}
