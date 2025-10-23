"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Mail, 
  Users, 
  Filter as FilterIcon, 
  X,
  RefreshCw,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react"
import { TrashIcon } from "@heroicons/react/24/outline"

const EditIcon = (props: any) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 20 20"
      width="1em"
      {...props}
    >
      <path
        d="M11.05 3.00002L4.20835 10.2417C3.95002 10.5167 3.70002 11.0584 3.65002 11.4334L3.34169 14.1334C3.23335 15.1084 3.93335 15.775 4.90002 15.6084L7.58335 15.15C7.95835 15.0834 8.48335 14.8084 8.74168 14.525L15.5834 7.28335C16.7667 6.03335 17.3 4.60835 15.4583 2.86668C13.625 1.14168 12.2334 1.75002 11.05 3.00002Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={10}
        strokeWidth={1.5}
      />
      <path
        d="M9.90833 4.20831C10.2667 6.50831 12.1333 8.26665 14.45 8.49998"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={10}
        strokeWidth={1.5}
      />
      <path
        d="M2.5 18.3333H17.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={10}
        strokeWidth={1.5}
      />
    </svg>
  );
};
import { User } from "@/types/user.types"
import { ConfirmationModal } from "./enhanced-users-table/confirmation-modal"
import { useToast } from "@/hooks/use-toast"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface UsersTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (userId: number) => void
  isLoading?: boolean
  showRoleColumn?: boolean
  showFiltersToggle?: boolean
  onResendInvite?: (userId: number) => Promise<void> | void
  suppressInternalModals?: boolean
  onBulkDeleteRequest?: (userIds: number[]) => void
  borderless?: boolean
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
    case "project_manager":
      return "bg-purple-500/10 text-purple-700"
    case "manager":
      return "bg-purple-500/10 text-purple-700"
    case "linguist":
      return "bg-amber-50 text-amber-700"
    case "translator":
      return "bg-blue-500/10 text-blue-700"
    case "reviewer":
      return "bg-emerald-500/10 text-emerald-700"
    case "vendor":
      return "bg-orange-500/10 text-orange-700"
    default:
      return "bg-gray-500/10 text-gray-700"
  }
}

const getRoleLabel = (role?: string) => {
  switch (role) {
    case "project_manager":
      return "Project Manager"
    case "manager":
      return "Project Manager"
    case "translator":
      return "Translator"
    case "reviewer":
      return "Reviewer"
    case "admin":
      return "Admin"
    case "editor":
      return "Editor"
    case "vendor":
      return "Translator"
    case "client":
      return "Client"
    case "linguist":
      return "Linguist"
    default:
      return role || "Unknown"
  }
}

export function UsersTable({ users, onEdit, onDelete, isLoading = false, showRoleColumn = true, showFiltersToggle = true, onResendInvite, suppressInternalModals = false, onBulkDeleteRequest, borderless = false }: UsersTableProps) {
  const { toast } = useToast()
  const [showFilters, setShowFilters] = useState(false)
  const [rowSelection, setRowSelection] = useState<{ [key: number]: boolean }>({})
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  // Filter states
  const [nameFilter, setNameFilter] = useState("")
  const [emailFilter, setEmailFilter] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Column filters state
  const [columnFilters, setColumnFilters] = useState({
    name: '',
    email: '',
    role: 'all'
  })

  // Filter users based on column filters
  const filteredUsers = users.filter(user => {
    const displayName = user.display_name || `${user.first_name} ${user.last_name}`.trim()
    const nameMatch = !columnFilters.name || displayName.toLowerCase().includes(columnFilters.name.toLowerCase())
    const emailMatch = !columnFilters.email || user.email.toLowerCase().includes(columnFilters.email.toLowerCase())
    const roleMatch = !showRoleColumn || columnFilters.role === 'all' || (user.role && user.role.toLowerCase() === columnFilters.role.toLowerCase())
    
    return nameMatch && emailMatch && roleMatch
  })

  // Pagination derived values
  const totalItems = filteredUsers.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex)

  const selectedRows = Object.keys(rowSelection).filter(key => rowSelection[parseInt(key)])
  const hasSelectedRows = selectedRows.length > 0

  const handleEdit = (user: User) => {
    onEdit(user)
    // Clear selectedUser immediately to prevent resend modal from opening
    setSelectedUser(null)
  }

  const handleDelete = (user: User) => {
    setSelectedUser(user)
    if (suppressInternalModals) {
      onDelete(user.id)
      // Clear selectedUser immediately to prevent resend modal from opening
      setSelectedUser(null)
    } else {
      setDeleteModalOpen(true)
    }
  }

  const handleBulkDelete = () => {
    if (suppressInternalModals) {
      const selectedUserIds = selectedRows.map(index => filteredUsers[parseInt(index)].id)
      onBulkDeleteRequest && onBulkDeleteRequest(selectedUserIds)
    } else {
      setBulkDeleteModalOpen(true)
    }
  }

  const clearAllFilters = () => {
    setColumnFilters({
      name: '',
      email: '',
      role: 'all'
    })
  }

  const hasActiveFilters = Object.entries(columnFilters).some(([key, value]) => {
    if (!showRoleColumn && key === 'role') return false
    return value !== '' && value !== 'all'
  })

  return (
    <TooltipProvider>
      <div className={`bg-white ${borderless ? '' : 'border-l border-r border-gray-100'} shadow-sm overflow-hidden`}>
      {/* Bulk Actions Toolbar */}
      {hasSelectedRows && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100 animate-in slide-in-from-top-2 duration-300 ease-out">
          <span className="text-sm text-gray-600">
            {selectedRows.length} item{selectedRows.length > 1 ? 's' : ''} selected
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleBulkDelete}
            className="gap-2 bg-red-50 text-red-700 border-red-200 hover:bg-red-100 hover:text-red-800 hover:border-red-300"
          >
            <TrashIcon className="h-4 w-4 text-red-500" />
            Delete Selected
          </Button>
        </div>
      )}

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-100 animate-in slide-in-from-top-2 duration-300 ease-out">
          {Object.entries(columnFilters).map(([key, value]) => {
            if (value && value !== 'all') {
              return (
                <Badge
                  key={key}
                  variant="outline"
                  className="px-2 py-1 flex items-center gap-1 bg-gray-50"
                >
                  {key}: {value}
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setColumnFilters(prev => ({
                        ...prev,
                        [key]: key === 'role' ? 'all' : ''
                      }))
                    }}
                    className="h-4 w-4 p-0 hover:bg-transparent ml-1"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )
            }
            return null
          })}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Clear all
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="w-[40px] px-4 py-2">
                <div className="flex items-center">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={selectedRows.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          const newSelection: { [key: number]: boolean } = {}
                          filteredUsers.forEach((_, index) => {
                            newSelection[index] = true
                          })
                          setRowSelection(newSelection)
                        } else {
                          setRowSelection({})
                        }
                      }}
                    />
                    <div 
                      className={`
                        w-5 h-5 rounded-md border-2 transition-all duration-200 ease-in-out cursor-pointer
                        ${selectedRows.length === filteredUsers.length && filteredUsers.length > 0
                          ? 'bg-[#35b083] border-[#35b083] shadow-sm' 
                          : 'bg-white border-gray-300 hover:border-[#35b083] hover:bg-gray-50'
                        }
                      `}
                      onClick={() => {
                        if (selectedRows.length === filteredUsers.length && filteredUsers.length > 0) {
                          setRowSelection({})
                        } else {
                          const newSelection: { [key: number]: boolean } = {}
                          filteredUsers.forEach((_, index) => {
                            newSelection[index] = true
                          })
                          setRowSelection(newSelection)
                        }
                      }}
                    >
                      {selectedRows.length === filteredUsers.length && filteredUsers.length > 0 && (
                        <svg 
                          className="w-3 h-3 text-white absolute top-1 left-1 transform scale-100 transition-transform duration-200 ease-out"
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          <path 
                            fillRule="evenodd" 
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                            clipRule="evenodd" 
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                Name
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                Email
              </th>
              {showRoleColumn && (
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                  Role
                </th>
              )}
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                <div className="flex items-center justify-between">
                  Actions
                  {showFiltersToggle && (
                    <Button
                      variant={showFilters ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => setShowFilters(!showFilters)}
                      className={`h-7 w-7 p-0 bg-white hover:bg-gray-50 transition-all duration-200 ${showFilters ? 'shadow-sm ring-1 ring-gray-200 bg-gray-50' : ''}`}
                    >
                      <FilterIcon className="h-4 w-4 text-gray-600" />
                    </Button>
                  )}
                </div>
              </th>
            </tr>

            {/* Filter Row */}
            {showFilters && (
              <tr className="border-b border-gray-100 bg-white animate-in slide-in-from-top-2 duration-300 ease-out">
                <td className="px-4 py-2"></td>
                <td className="px-4 py-2">
                  <Input
                    value={columnFilters.name}
                    onChange={(e) => setColumnFilters(prev => ({ ...prev, name: e.target.value }))}
                    className="h-8 text-sm"
                  />
                </td>
                <td className="px-4 py-2">
                  <Input
                    value={columnFilters.email}
                    onChange={(e) => setColumnFilters(prev => ({ ...prev, email: e.target.value }))}
                    className="h-8 text-sm"
                  />
                </td>
                {showRoleColumn && (
                  <td className="px-4 py-2">
                    <Select value={columnFilters.role} onValueChange={(value) => setColumnFilters(prev => ({ ...prev, role: value }))}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="project_manager">Project Manager</SelectItem>
                        <SelectItem value="linguist">Linguist</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                )}
                <td className="px-4 py-2"></td>
              </tr>
            )}
          </thead>
          <tbody>
            {isLoading ? (
              // Loading skeletons for table rows
              [...Array(8)].map((_, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="w-[40px] px-4 py-3">
                    <Skeleton className="h-4 w-4 rounded" />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3 w-3 rounded" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3 w-3 rounded" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </td>
                  <td className="px-3 py-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-8 w-8 rounded" />
                    </div>
                  </td>
                </tr>
              ))
            ) : paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={showRoleColumn ? 5 : 4} className="px-4 py-8 text-sm text-gray-500 text-center">
                  No results found
                </td>
              </tr>
            ) : paginatedUsers.map((user, index) => (
                <tr key={user.id} className={`border-b border-gray-50 hover:bg-gray-50 ${rowSelection[index] ? 'bg-gray-50' : ''}`}>
                  <td className="w-[40px] px-4 py-3">
                    <div className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={!!rowSelection[index]}
                          onChange={(e) => {
                            setRowSelection(prev => ({
                              ...prev,
                              [index]: e.target.checked
                            }))
                          }}
                        />
                        <div 
                          className={`
                            w-5 h-5 rounded-md border-2 transition-all duration-200 ease-in-out cursor-pointer
                            ${rowSelection[index] 
                              ? 'bg-[#35b083] border-[#35b083] shadow-sm' 
                              : 'bg-white border-gray-300 hover:border-[#35b083] hover:bg-gray-50'
                            }
                          `}
                          onClick={() => {
                            setRowSelection(prev => ({
                              ...prev,
                              [index]: !prev[index]
                            }))
                          }}
                        >
                          {rowSelection[index] && (
                            <svg 
                              className="w-3 h-3 text-white absolute top-1 left-1 transform scale-100 transition-transform duration-200 ease-out"
                              fill="currentColor" 
                              viewBox="0 0 20 20"
                            >
                              <path 
                                fillRule="evenodd" 
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                                clipRule="evenodd" 
                              />
                            </svg>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-[#35b083] text-sm font-medium">
                      {user.display_name || `${user.first_name} ${user.last_name}`.trim()}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-gray-900 text-sm">{user.email}</span>
                  </td>
                  {showRoleColumn && (
                    <td className="px-3 py-2">
                      <Badge variant="secondary" className={`text-xs font-medium px-2.5 py-1 rounded-full ${getRoleColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(user)}
                            className="h-8 w-8 p-0 hover:bg-gray-100"
                          >
                            <EditIcon className="h-4 w-4 text-gray-500" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="rounded-lg">Edit User</TooltipContent>
                      </Tooltip>
                    {onResendInvite && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedUser(user)}
                            className="h-8 w-8 p-0 hover:bg-gray-100"
                          >
                            <RefreshCw className="h-4 w-4 text-gray-600" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="rounded-lg">Resend email</TooltipContent>
                      </Tooltip>
                    )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(user)}
                            className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                          >
                            <TrashIcon className="h-4 w-4 text-red-500" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-red-400 text-white rounded-lg">Delete User</TooltipContent>
                      </Tooltip>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 bg-white">
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              className="h-8 w-8 p-0 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center gap-1 mx-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (safeCurrentPage <= 3) {
                  pageNum = i + 1;
                } else if (safeCurrentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = safeCurrentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === safeCurrentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-8 w-8 p-0 text-sm ${
                      pageNum === safeCurrentPage 
                        ? "bg-[#00ab7d] text-white hover:bg-[#00ab7d]/90" 
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              className="h-8 w-8 p-0 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {!suppressInternalModals && (
        <>
          {/* Resend Invite Confirmation */}
          <ConfirmationModal
            isOpen={!!selectedUser && !!onResendInvite}
            onClose={() => setSelectedUser(null)}
            onConfirm={async () => {
              if (selectedUser && onResendInvite) {
                await onResendInvite(selectedUser.id)
                toast({ title: 'Invitation resent', description: 'Email has been resent successfully' })
                setSelectedUser(null)
              }
            }}
            title="Resend Invitation"
            message={`Resend invitation to "${selectedUser?.display_name || `${selectedUser?.first_name} ${selectedUser?.last_name}`.trim()}"?`}
            confirmText="Resend"
            variant="success"
          />
          <ConfirmationModal
            isOpen={deleteModalOpen}
            onClose={() => {
              setDeleteModalOpen(false)
              setSelectedUser(null) // Clear selectedUser when closing delete modal
            }}
            onConfirm={() => {
              if (selectedUser) {
                onDelete(selectedUser.id)
                setDeleteModalOpen(false)
                setSelectedUser(null)
              }
            }}
            title="Delete User"
            message={`Are you sure you want to delete "${selectedUser?.display_name || `${selectedUser?.first_name} ${selectedUser?.last_name}`.trim()}"? This action cannot be undone.`}
            confirmText="Delete"
            variant="danger"
          />

          <ConfirmationModal
            isOpen={bulkDeleteModalOpen}
            onClose={() => setBulkDeleteModalOpen(false)}
            onConfirm={() => {
              const selectedUserIds = selectedRows.map(index => filteredUsers[parseInt(index)].id)
              selectedUserIds.forEach(userId => onDelete(userId))
              setBulkDeleteModalOpen(false)
              setRowSelection({})
            }}
            title="Delete Selected Users"
            message={`Are you sure you want to delete ${selectedRows.length} selected user${selectedRows.length > 1 ? 's' : ''}? This action cannot be undone.`}
            confirmText="Delete All"
            variant="danger"
          />
        </>
      )}
      </div>
    </TooltipProvider>
  )
}
