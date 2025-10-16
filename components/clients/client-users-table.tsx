"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Filter as FilterIcon, Trash2, X, User, Mail, Shield, ChevronLeft, ChevronRight } from "lucide-react"
import { User as ApiUser } from '@/types/user.types'
import { useToast } from '@/hooks/use-toast'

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

interface ClientUsersTableProps {
  users: ApiUser[]
  onEdit: (user: ApiUser) => void
  onDelete: (user: ApiUser) => void
  onResend?: (userId: number) => void
  isLoading?: boolean
  onBulkDeleted?: (userIds: number[]) => void
  hideRoleColumn?: boolean
}

export function ClientUsersTable({ users, onEdit, onDelete, onResend, isLoading = false, onBulkDeleted, hideRoleColumn = false }: ClientUsersTableProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [rowSelection, setRowSelection] = useState<Record<number, boolean>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const { toast } = useToast()

  // Filter states
  const [nameFilter, setNameFilter] = useState("")
  const [emailFilter, setEmailFilter] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")

  // Filter users based on column filters
  const filteredUsers = users.filter(user => {
    const displayName = user.display_name || `${user.first_name} ${user.last_name}`.trim()
    const nameMatch = !nameFilter || displayName.toLowerCase().includes(nameFilter.toLowerCase())
    const emailMatch = !emailFilter || user.email.toLowerCase().includes(emailFilter.toLowerCase())
    const roleMatch = hideRoleColumn || roleFilter === "all" || (user.role && user.role.toLowerCase() === roleFilter.toLowerCase())
    return nameMatch && emailMatch && roleMatch
  })

  const selectedRows = Object.values(rowSelection).filter(Boolean).length
  const hasSelectedRows = selectedRows > 0

  const handleBulkDelete = () => {
    if (!onBulkDeleted) return
    
    const selectedUserIds = Object.keys(rowSelection)
      .filter(index => rowSelection[parseInt(index)])
      .map(index => users[parseInt(index)].id as number)

    if (selectedUserIds.length === 0) return
    
    onBulkDeleted(selectedUserIds)
    setRowSelection({})
  }

  const clearAllFilters = () => {
    setNameFilter("")
    setEmailFilter("")
    setRoleFilter("all")
  }

  const hasActiveFilters = nameFilter !== "" || emailFilter !== "" || (!hideRoleColumn && roleFilter !== "all")

  // Pagination
  const totalItems = filteredUsers.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex)

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'manager':
        return 'bg-blue-100 text-blue-800'
      case 'translator':
        return 'bg-green-100 text-green-800'
      case 'reviewer':
        return 'bg-purple-100 text-purple-800'
      case 'client':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <Card className="shadow-sm bg-white">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, index) => (
                <Skeleton key={index} className="h-4 w-24" />
              ))}
            </div>
            {[...Array(5)].map((_, index) => (
              <div key={index} className="grid grid-cols-4 gap-4">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card className="shadow-sm bg-white">
        <CardContent className="p-0">
          {/* Bulk Actions Toolbar */}
          {hasSelectedRows && (
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
              <span className="text-sm text-gray-600">
                {selectedRows} item{selectedRows > 1 ? 's' : ''} selected
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkDelete}
                className="gap-2 bg-red-50 text-red-700 border-red-200 hover:bg-red-100 hover:text-red-800 hover:border-red-300"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
                Delete Selected
              </Button>
            </div>
          )}

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-200">
              {nameFilter && (
                <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-gray-50">
                  Name: {nameFilter}
                  <Button
                    variant="ghost"
                    onClick={() => setNameFilter("")}
                    className="h-4 w-4 p-0 hover:bg-transparent ml-1"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {emailFilter && (
                <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-gray-50">
                  Email: {emailFilter}
                  <Button
                    variant="ghost"
                    onClick={() => setEmailFilter("")}
                    className="h-4 w-4 p-0 hover:bg-transparent ml-1"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {!hideRoleColumn && roleFilter !== "all" && (
                <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-gray-50">
                  Role: {roleFilter}
                  <Button
                    variant="ghost"
                    onClick={() => setRoleFilter("all")}
                    className="h-4 w-4 p-0 hover:bg-transparent ml-1"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear all
                </Button>
              )}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-white">
                  <th className="w-[40px] px-4 py-2">
                    <div className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={selectedRows === filteredUsers.length && filteredUsers.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              const newSelection: Record<number, boolean> = {}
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
                            ${selectedRows === filteredUsers.length && filteredUsers.length > 0
                              ? 'bg-[#00ab7d] border-[#00ab7d] shadow-sm' 
                              : 'bg-white border-gray-300 hover:border-[#00ab7d] hover:bg-gray-50'
                            }
                          `}
                          onClick={() => {
                            const isCurrentlySelected = selectedRows === filteredUsers.length && filteredUsers.length > 0
                            if (isCurrentlySelected) {
                              setRowSelection({})
                            } else {
                              const newSelection: Record<number, boolean> = {}
                              filteredUsers.forEach((_, index) => {
                                newSelection[index] = true
                              })
                              setRowSelection(newSelection)
                            }
                          }}
                        >
                          {selectedRows === filteredUsers.length && filteredUsers.length > 0 && (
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
                    User Name
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                    Email
                  </th>
                  {!hideRoleColumn && (
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                      Role
                    </th>
                  )}
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                    <div className="flex items-center justify-between">
                      <span>Actions</span>
                      <Button
                        variant={showFilters ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setShowFilters(!showFilters)}
                        className="h-7 w-7 p-0 bg-white hover:bg-gray-50 transition-all duration-200"
                      >
                        <FilterIcon className="h-4 w-4 text-gray-600" />
                      </Button>
                    </div>
                  </th>
                </tr>

                {/* Filter Row */}
                {showFilters && (
                  <tr className="border-b border-gray-200 bg-white">
                    <th className="w-[40px] px-4 py-2"></th>
                    <th className="px-4 py-2">
                      <Input
                        placeholder="Filter by name..."
                        value={nameFilter}
                        onChange={(e) => setNameFilter(e.target.value)}
                        className="h-8 text-sm"
                      />
                    </th>
                    <th className="px-4 py-2">
                      <Input
                        placeholder="Filter by email..."
                        value={emailFilter}
                        onChange={(e) => setEmailFilter(e.target.value)}
                        className="h-8 text-sm"
                      />
                    </th>
                    {!hideRoleColumn && (
                      <th className="px-4 py-2">
                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue placeholder="All Roles" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Roles</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="translator">Translator</SelectItem>
                            <SelectItem value="reviewer">Reviewer</SelectItem>
                          </SelectContent>
                        </Select>
                      </th>
                    )}
                    <th className="px-4 py-2"></th>
                  </tr>
                )}
              </thead>
              <tbody>
            {paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-sm text-gray-500 text-center">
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
                                ? 'bg-[#00ab7d] border-[#00ab7d] shadow-sm' 
                                : 'bg-white border-gray-300 hover:border-[#00ab7d] hover:bg-gray-50'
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
                      <span className="text-gray-900 text-sm font-medium">{user.display_name || `${user.first_name} ${user.last_name}`.trim()}</span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="text-gray-900 text-sm">{user.email}</span>
                    </td>
                    {!hideRoleColumn && (
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Shield className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <Badge variant="outline" className={`text-xs ${getRoleColor(user.role || '')}`}>
                            {user.role || 'N/A'}
                          </Badge>
                        </div>
                      </td>
                    )}
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEdit(user)}
                              className="h-8 w-8 p-0 hover:bg-gray-100"
                            >
                              <EditIcon className="h-4 w-4 text-gray-500" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="rounded-lg">Edit User</TooltipContent>
                        </Tooltip>
                        {onResend && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onResend(user.id as number)}
                                className="h-8 w-8 p-0 hover:bg-gray-100"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-600"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6m12-4a9 9 0 0 1-15 6.7L3 16"/></svg>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-lg bg-white text-gray-900 border border-gray-200 shadow-sm">Resend Invitation</TooltipContent>
                          </Tooltip>
                        )}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDelete(user)}
                              className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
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

          {/* Pagination Controls */}
          <div className="px-6 py-4 bg-white">
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center gap-1 mx-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`h-8 w-8 p-0 text-sm ${
                          pageNum === currentPage 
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
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
} 