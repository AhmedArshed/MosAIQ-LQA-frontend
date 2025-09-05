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
  Trash2, 
  X,
  Pencil,
  MoreHorizontal
} from "lucide-react"
import { User } from "@/types/user.types"
import { ConfirmationModal } from "./enhanced-users-table/confirmation-modal"

interface UsersTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (userId: number) => void
  isLoading?: boolean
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
      return "bg-purple-500/10 text-purple-700 border border-purple-200"
    case "manager":
      return "bg-purple-500/10 text-purple-700 border border-purple-200"
    case "translator":
      return "bg-blue-500/10 text-blue-700 border border-blue-200"
    case "reviewer":
      return "bg-emerald-500/10 text-emerald-700 border border-emerald-200"
    case "vendor":
      return "bg-orange-500/10 text-orange-700 border border-orange-200"
    default:
      return "bg-gray-500/10 text-gray-700 border border-gray-200"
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
    default:
      return role || "Unknown"
  }
}

export function UsersTable({ users, onEdit, onDelete, isLoading = false }: UsersTableProps) {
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
    const roleMatch = columnFilters.role === 'all' || (user.role && user.role.toLowerCase() === columnFilters.role.toLowerCase())
    
    return nameMatch && emailMatch && roleMatch
  })

  const selectedRows = Object.keys(rowSelection).filter(key => rowSelection[parseInt(key)])
  const hasSelectedRows = selectedRows.length > 0

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setEditModalOpen(true)
    onEdit(user)
  }

  const handleDelete = (user: User) => {
    setSelectedUser(user)
    setDeleteModalOpen(true)
  }

  const handleBulkDelete = () => {
    setBulkDeleteModalOpen(true)
  }

  const clearAllFilters = () => {
    setColumnFilters({
      name: '',
      email: '',
      role: 'all'
    })
  }

  const hasActiveFilters = Object.values(columnFilters).some(value => value !== '' && value !== 'all')

  return (
    <div className="rounded-lg border bg-white shadow-sm overflow-hidden">
      {/* Bulk Actions Toolbar */}
      {hasSelectedRows && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
          <span className="text-sm text-gray-600">
            {selectedRows.length} item{selectedRows.length > 1 ? 's' : ''} selected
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
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="w-[40px] px-4 py-3">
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
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                Role
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                <div className="flex items-center justify-between">
                  Actions
                  <Button
                    variant={showFilters ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`h-7 w-7 p-0 bg-white hover:bg-gray-50 transition-all duration-200 ${showFilters ? 'shadow-sm ring-1 ring-gray-200 bg-gray-50' : ''}`}
                  >
                    <FilterIcon className="h-4 w-4 text-gray-600" />
                  </Button>
                </div>
              </th>
            </tr>

            {/* Filter Row */}
            {showFilters && (
              <tr className="border-b border-gray-200 bg-white">
                <td className="px-4 py-2"></td>
                <td className="px-4 py-2">
                  <Input
                    placeholder="Name"
                    value={columnFilters.name}
                    onChange={(e) => setColumnFilters(prev => ({ ...prev, name: e.target.value }))}
                    className="h-8 text-sm"
                  />
                </td>
                <td className="px-4 py-2">
                  <Input
                    placeholder="Email"
                    value={columnFilters.email}
                    onChange={(e) => setColumnFilters(prev => ({ ...prev, email: e.target.value }))}
                    className="h-8 text-sm"
                  />
                </td>
                <td className="px-4 py-2">
                  <Select value={columnFilters.role} onValueChange={(value) => setColumnFilters(prev => ({ ...prev, role: value }))}>
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="translator">Translator</SelectItem>
                      <SelectItem value="vendor">Vendor</SelectItem>
                      <SelectItem value="client">Client</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </td>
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
            ) : (
              filteredUsers.map((user, index) => (
                <tr key={user.id} className={`border-b border-gray-100 hover:bg-gray-50 ${rowSelection[index] ? 'bg-gray-50' : ''}`}>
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
                    <Badge variant="secondary" className={`text-xs font-medium px-2.5 py-1 rounded-full ${getRoleColor(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(user)}
                        className="h-8 w-8 p-0 hover:bg-gray-100"
                      >
                        <Pencil className="h-4 w-4 text-gray-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(user)}
                        className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4 text-gray-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
        <div className="text-sm text-gray-600">
          Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> users
        </div>
      </div>

      {/* Modals */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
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
    </div>
  )
}
