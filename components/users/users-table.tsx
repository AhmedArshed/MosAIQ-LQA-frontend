"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mail, Building2, Globe, Award } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

import { Users, EllipsisVertical } from "lucide-react"

import { User, ClientUserProfile, VendorUserProfile } from "@/types/user.types"

interface UsersTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (userId: number) => void
}

const getLanguageName = (code: string) => {
  const languageMap: { [key: string]: string } = {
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
  return languageMap[code] || code
}

const getRoleColor = (role?: string) => {
  switch (role) {
    case "manager":
      return "bg-purple-100 text-purple-800"
    case "translator":
      return "bg-blue-100 text-blue-800"
    case "admin":
      return "bg-green-100 text-green-800"
    case "editor":
      return "bg-orange-100 text-orange-800"
    default:
      return "bg-gray-100 text-gray-600"
  }
}

const getRoleLabel = (role?: string) => {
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
      return role || "Unknown"
  }
}




const getDetails = (user: User) => {
  
  if (user?.role === "client") {
    if (user?.profile && "industry" in user.profile) {
      return (
        <div className="flex items-center gap-1">
          <Building2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-600">
            {(user.profile as ClientUserProfile).industry}
          </span>
        </div>
      )
    }
  }
  else if (user?.role === "vendor") {
    if (user?.profile && "language_specializations" in user.profile) {
      const vendorProfile = user.profile as VendorUserProfile
      const languages = vendorProfile.language_specializations
      
      if (languages && languages.length > 0) {
        return (
          <div className="flex items-center gap-1">
            <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
            <div className="flex flex-wrap gap-1">
              {languages.slice(0, 2).map((lang) => (
                <Badge key={lang.id} variant="secondary" className="text-xs h-3 px-1 rounded">
                  {lang.name}
                </Badge>
              ))}
              {languages.length > 2 && (
                <Badge variant="secondary" className="text-xs h-3 px-1 rounded">
                  +{languages.length - 2}
                </Badge>
              )}
            </div>
          </div>
        )
      }
    }
  }
  
  return null
}

export function UsersTable({ users, onEdit, onDelete }: UsersTableProps) {
  // console.debug(users)
  return (
    <Card className="rounded-lg">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Name</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Email</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Role</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Details</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Projects</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Status</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Action</th>
                
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                      <span className="text-[#35b083] text-sm font-medium">
                        {user.display_name || `${user.first_name} ${user.last_name}`.trim()}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-900 text-sm">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="secondary" className={`text-xs h-4 px-2 rounded-md uppercase ${getRoleColor(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <div className="space-y-1">
                      {getDetails(user)}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
                      {user.project_counter || 0}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <Badge
                      variant="secondary"
                      className={`text-xs h-4 px-2 rounded-md uppercase ${
                        user.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {user.status || "active"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-5 w-5 rounded-md">
                          <EllipsisVertical className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(user)}>Edit User</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(user.id)} className="text-red-600">
                          Delete User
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
