"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Filter as FilterIcon, Trash2, X, Pencil, User, Mail, Shield } from "lucide-react"
import { User as ApiUser } from '@/types/user.types'

interface ClientUsersTableProps {
  users: ApiUser[]
  onEdit: (user: ApiUser) => void
  onDelete: (user: ApiUser) => void
  isLoading?: boolean
}

export function ClientUsersTable({ users, onEdit, onDelete, isLoading = false }: ClientUsersTableProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [rowSelection, setRowSelection] = useState<Record<number, boolean>>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Filter states
  const [nameFilter, setNameFilter] = useState("")
  const [emailFilter, setEmailFilter] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")

  // Filter users based on column filters
  const filteredUsers = users.filter(user => {
    const displayName = user.display_name || `${user.first_name} ${user.last_name}`.trim()
    const nameMatch = !nameFilter || displayName.toLowerCase().includes(nameFilter.toLowerCase())
    const emailMatch = !emailFilter || user.email.toLowerCase().includes(emailFilter.toLowerCase())
    const roleMatch = roleFilter === "all" || (user.role && user.role.toLowerCase() === roleFilter.toLowerCase())
    return nameMatch && emailMatch && roleMatch
  })

  const selectedRows = Object.keys(rowSelection).length
  const hasSelectedRows = selectedRows > 0

  const handleBulkDelete = () => {
    // Handle bulk delete logic
    console.log('Bulk delete selected users')
  }

  const clearAllFilters = () => {
    setNameFilter("")
    setEmailFilter("")
    setRoleFilter("all")
  }

  const hasActiveFilters = nameFilter !== "" || emailFilter !== "" || roleFilter !== "all"

  // Pagination
  const totalItems = filteredUsers.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex)

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'manager':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'translator':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'reviewer':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'client':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (isLoading) {
    return (
      <Card className="rounded-lg shadow-sm border-0 bg-white">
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
      <Card className="rounded-lg shadow-sm border-0 bg-white">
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
                className="gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
              >
                <Trash2 className="h-4 w-4" />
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
              {roleFilter !== "all" && (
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
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="w-[40px] px-4 py-3">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-[#35b083] focus:ring-[#35b083] focus:ring-2 focus:ring-offset-0"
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
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                    User Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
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
                    <th className="px-4 py-2"></th>
                  </tr>
                )}
              </thead>
              <tbody>
                {paginatedUsers.map((user, index) => (
                  <tr key={user.id} className={`border-b border-gray-100 hover:bg-gray-50 ${rowSelection[index] ? 'bg-gray-50' : ''}`}>
                    <td className="w-[40px] px-4 py-3">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 text-[#35b083] focus:ring-[#35b083] focus:ring-2 focus:ring-offset-0"
                          checked={!!rowSelection[index]}
                          onChange={(e) => {
                            setRowSelection(prev => ({
                              ...prev,
                              [index]: e.target.checked
                            }))
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                        <span className="text-gray-900 text-sm font-medium">{user.display_name || `${user.first_name} ${user.last_name}`.trim()}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="text-gray-900 text-sm">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Shield className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <Badge variant="outline" className={`text-xs ${getRoleColor(user.role || '')}`}>
                          {user.role || 'N/A'}
                        </Badge>
                      </div>
                    </td>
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
                              <Pencil className="h-4 w-4 text-gray-600" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Edit User</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDelete(user)}
                              className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4 text-gray-600" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete User</TooltipContent>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
            <div className="text-sm text-gray-700">
              Showing{' '}
              <strong>{startIndex + 1}</strong>{' '}
              to{' '}
              <strong>{Math.min(endIndex, totalItems)}</strong>{' '}
              <span className="hidden sm:inline">of</span>{' '}
              <strong>{totalItems}</strong>{' '}
              <span className="hidden sm:inline">results</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 mr-4">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    const newPageSize = Number(e.target.value)
                    setPageSize(newPageSize)
                    setCurrentPage(1)
                  }}
                  className="h-8 text-sm border-gray-200 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {[10, 20, 30, 40, 50].map((size) => (
                    <option key={size} value={size}>
                      {size} rows
                    </option>
                  ))}
                </select>
              </div>
              <nav className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0"
                >
                  {'⏮'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0"
                >
                  {'◀'}
                </Button>
                <span className="px-3 py-1 text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0"
                >
                  {'▶'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0"
                >
                  {'⏭'}
                </Button>
              </nav>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
} 