"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Building2, Mail, Globe, MapPin } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Vendor, getVendorFullName, getVendorEmail, getVendorLanguageCodes } from "@/interfaces/vendor"
import { getLocaleDisplayName, getLocaleFlag } from "@/types/locale"

// Interface for component props - follows PascalCase
interface VendorsTableProps {
  vendors: Vendor[]
  onEdit: (vendor: Vendor) => void
  onDelete: (vendorId: number) => void
}

// Constants use SCREAMING_SNAKE_CASE
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  fr: "French",
  de: "German",
  es: "Spanish",
  it: "Italian",
  pt: "Portuguese",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese",
  ru: "Russian",
  ar: "Arabic",
  hi: "Hindi",
  nl: "Dutch",
  sv: "Swedish",
  da: "Danish",
  no: "Norwegian",
}

// Functions use camelCase
function getLanguageName(code: string): string {
  return LANGUAGE_NAMES[code] || code
}

export function VendorsTable({ vendors, onEdit, onDelete }: VendorsTableProps) {
  // Function uses camelCase
  const getStatusColor = (status: string): string => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800"
      case "inactive":
        return "bg-red-100 text-red-800"
      case "suspended":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  return (
    <Card className="flex-1 flex flex-col">
      <CardContent className="p-0 flex-1 flex flex-col">
        <div className="overflow-auto max-h-[calc(100vh-200px)]">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Vendor Name</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Email</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Locale</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Languages</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Status</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Projects</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((vendor) => (
                <tr key={vendor.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                      <span className="text-[#35b083] text-sm font-medium">{getVendorFullName(vendor)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-900 text-sm">{getVendorEmail(vendor)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {/* <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" /> */}
                      <div className="flex items-center gap-1">
                        <span className="text-sm">{getLocaleFlag(vendor.locale)}</span>
                        <span className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-secondary/80 h-4 px-1 text-xs bg-[#00A875]/10 text-[#00A875] border-[#00A875]/20">
                          {getLocaleDisplayName(vendor.locale)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <div className="flex flex-wrap gap-1">
                        {getVendorLanguageCodes(vendor).slice(0, 3).map((lang) => (
                          <Badge key={lang} variant="secondary" className="text-xs h-4 px-1 rounded-md">
                            {getLanguageName(lang)}
                          </Badge>
                        ))}
                        {getVendorLanguageCodes(vendor).length > 3 && (
                          <Badge variant="secondary" className="text-xs h-4 px-1 rounded-md">
                            +{getVendorLanguageCodes(vendor).length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className={`text-xs h-4 px-2 rounded-md capitalize ${getStatusColor(vendor?.user?.status)}`}
                      >
                        {vendor?.user?.status}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
                      { 0}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-5 w-5 rounded-md">
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(vendor)}>Edit Vendor</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(vendor.id)} className="text-red-600">
                          Delete Vendor
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
