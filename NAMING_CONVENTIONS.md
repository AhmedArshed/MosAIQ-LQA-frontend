# TypeScript Naming Conventions

This document outlines the naming conventions used throughout the MosAIQ application to ensure consistent, maintainable code.

## 📋 **Naming Convention Summary**

### **Enums** - `PascalCase` with descriptive suffixes
```typescript
export enum LocaleCodeEnum {
  EN_US = 'en_US',
  FR_FR = 'fr_FR',
  DE_DE = 'de_DE'
}

export enum VendorStatusEnum {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}
```
```

### **Interfaces** - `PascalCase` with "Interface" suffix
```typescript
export interface VendorInterface {
  id: number
  display_id: string
  user: VendorUserInterface
}

export interface LocaleOptionInterface {
  value: LocaleCodeEnum
  label: string
  flag: string
}

export interface VendorsTableProps {
  vendors: Vendor[]
  onEdit: (vendor: Vendor) => void
  onDelete: (vendorId: number) => void
}
```

### **Types** - `PascalCase` with descriptive suffixes
```typescript
export type VendorStatusType = 'Active' | 'Inactive' | 'Suspended'
export type SupportedLanguageType = string
export type LocalesByLanguageType = Record<string, LocaleCodeEnum[]>
```

### **Functions** - `camelCase`
```typescript
export function getVendorFullName(vendor: Vendor): string
export function getLocaleDisplayName(localeCode: string): string
export function isValidLocale(locale: string): locale is LocaleCodeEnum
```

### **Variables** - `camelCase`
```typescript
const vendorEmail = getVendorEmail(vendor)
const activeVendors = vendors.filter(v => v.status === 'active')
const localeInfo = getLocaleInfo(locale)
```

### **Constants** - `SCREAMING_SNAKE_CASE`
```typescript
export const LOCALE_DISPLAY_NAMES: Record<LocaleCodeEnum, string> = { ... }
export const ALL_LOCALE_OPTIONS: LocaleOptionInterface[] = [ ... ]
export const COMMON_LOCALES: LocaleCodeEnum[] = [ ... ]

const LANGUAGE_NAMES: Record<string, string> = { ... }
const FLAG_MAP: Record<string, string> = { ... }
```

### **Component Names** - `PascalCase`
```typescript
export function VendorsTable({ vendors, onEdit, onDelete }: VendorsTableProps)
export function VendorForm({ isOpen, onClose, onSubmit }: VendorFormProps)
export default function VendorsPage({ onNavigate }: VendorsPageProps)
```

### **File Names**
- **Components**: `PascalCase` - `VendorsTable.tsx`, `VendorForm.tsx`
- **Utilities**: `camelCase` - `localeUtils.ts`, `errorUtils.ts`
- **Types/Interfaces**: `camelCase` - `vendor.ts`, `locale.ts`
- **Pages**: `camelCase` - `page.tsx`, `layout.tsx`

## 🎯 **Best Practices Applied**

### **1. Consistent Export Patterns**
```typescript
// ✅ Good - Clear, descriptive names
export const ALL_LOCALE_OPTIONS: LocaleOption[]
export function getVendorFullName(vendor: Vendor): string
export interface VendorResponse { vendors: Vendor[] }

// ❌ Avoid - Unclear, inconsistent naming
export const localeOptions
export function getFullName(v)
export interface vendorResponse
```

### **2. Type Safety**
```typescript
// ✅ Good - Strongly typed with proper interfaces
export function getVendorInfo(vendor: Vendor): LocaleInfoInterface
export const COMMON_LOCALES: LocaleCodeEnum[]

// ❌ Avoid - Loose typing
export function getVendorInfo(vendor: any): any
export const commonLocales: string[]
```

### **3. Descriptive Naming**
```typescript
// ✅ Good - Self-documenting names
const transformedVendors = vendors.map(...)
const getGroupedLocaleOptions = () => { ... }
const LOCALE_DISPLAY_NAMES: Record<LocaleCodeEnum, string>

// ❌ Avoid - Unclear abbreviations
const tVendors = vendors.map(...)
const getGLO = () => { ... }
const LDN: Record<LocaleCodeEnum, string>
```

### **4. Consistent Imports**
```typescript
// ✅ Good - Organized, grouped imports
import { LocaleCodeEnum, LocaleOptionInterface, getLocaleDisplayName } from '@/types/locale'
import { VendorInterface, getVendorFullName } from '@/interfaces/vendor'
import { ALL_LOCALE_OPTIONS, COMMON_LOCALES } from '@/utils/localeUtils'
```

## 🔧 **Updated Files**

- **`/types/locale.ts`** - Enum, interfaces, types, and functions for locale management
- **`/utils/localeUtils.ts`** - Utility functions and constants for locale operations
- **`/interfaces/vendor.ts`** - Vendor-related interfaces and helper functions
- **`/components/vendors/vendors-table.tsx`** - Component with proper naming conventions
- **`/app/(pages)/vendors/page.tsx`** - Page component following conventions

All files now follow consistent TypeScript naming conventions for maximum maintainability and developer experience.
