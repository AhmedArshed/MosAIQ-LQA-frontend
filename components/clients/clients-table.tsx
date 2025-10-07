"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { 
  Filter as FilterIcon, 
  Trash2, 
  X,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight
} from "lucide-react"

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
import Link from "next/link"
import { ClientDate } from "@/components/ClientDate"
import { ConfirmationModal } from '@/components/clients/confirmation-modal'
import { Client, bulkDeleteClients } from '@/services/clientService'
import { useToast } from '@/hooks/use-toast'

interface ClientsTableProps {
  clients: Client[]
  onEdit: (client: Client) => void
  onDelete: (client: Client) => void
  isLoading?: boolean
  onBulkDeleted?: () => void
}

export function ClientsTable({ clients, onEdit, onDelete, isLoading = false, onBulkDeleted }: ClientsTableProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [rowSelection, setRowSelection] = useState<Record<number, boolean>>({})
  const [columnFilters, setColumnFilters] = useState<any[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false)
  const { toast } = useToast()

  // Filter states
  const [nameFilter, setNameFilter] = useState("")
  const [createdAtFilter, setCreatedAtFilter] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")

  // Filter clients based on column filters
  const filteredClients = clients.filter(client => {
    const nameMatch = !nameFilter || client.name.toLowerCase().includes(nameFilter.toLowerCase())
    const createdAtMatch = !createdAtFilter || client.created_at?.includes(createdAtFilter)
    return nameMatch && createdAtMatch
  })

  const selectedRows = Object.values(rowSelection).filter(Boolean).length
  const hasSelectedRows = selectedRows > 0

  const handleBulkDelete = () => {
    setBulkDeleteModalOpen(true)
  }

  const handleBulkDeleteConfirm = async () => {
    try {
      const selectedClientIds = Object.keys(rowSelection)
        .filter(index => rowSelection[parseInt(index)])
        .map(index => filteredClients[parseInt(index)].id)

      if (selectedClientIds.length === 0) {
        setBulkDeleteModalOpen(false)
        return
      }

      const res = await bulkDeleteClients(selectedClientIds)
      if (res.success) {
        toast({ title: 'Deleted', description: 'Selected clients were deleted successfully.' })
        if (onBulkDeleted) {
          await onBulkDeleted()
        }
      } else {
        toast({ title: 'Delete failed', description: res.message || 'Could not delete selected clients', variant: 'destructive' })
      }
    } catch (e: any) {
      toast({ title: 'Delete failed', description: e?.message || 'Could not delete selected clients', variant: 'destructive' })
    } finally {
      setRowSelection({})
      setBulkDeleteModalOpen(false)
    }
  }

  const clearAllFilters = () => {
    setNameFilter("")
    setCreatedAtFilter("")
    setColumnFilters([])
  }

  const hasActiveFilters = nameFilter !== "" || createdAtFilter !== ""

  // Pagination
  const totalItems = filteredClients.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedClients = filteredClients.slice(startIndex, endIndex)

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
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-16" />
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
      <Card className="bg-white border-l border-r border-gray-100 shadow-sm">
        <CardContent className="p-0">
          {/* Bulk Actions Toolbar */}
          {hasSelectedRows && (
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100 animate-in slide-in-from-top-2 duration-300 ease-out">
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
            <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-100 animate-in slide-in-from-top-2 duration-300 ease-out">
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
              {createdAtFilter && (
                <Badge variant="outline" className="px-2 py-1 flex items-center gap-1 bg-gray-50">
                  Created At: {createdAtFilter}
                  <Button
                    variant="ghost"
                    onClick={() => setCreatedAtFilter("")}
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
                  <th className="w-[40px] px-4 py-3">
                    <div className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={selectedRows === filteredClients.length && filteredClients.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              const newSelection: Record<number, boolean> = {}
                              filteredClients.forEach((_, index) => {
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
                            ${selectedRows === filteredClients.length && filteredClients.length > 0
                              ? 'bg-[#35b083] border-[#35b083] shadow-sm' 
                              : 'bg-white border-gray-300 hover:border-[#35b083] hover:bg-gray-50'
                            }
                          `}
                          onClick={() => {
                            if (selectedRows === filteredClients.length && filteredClients.length > 0) {
                              setRowSelection({})
                            } else {
                              const newSelection: Record<number, boolean> = {}
                              filteredClients.forEach((_, index) => {
                                newSelection[index] = true
                              })
                              setRowSelection(newSelection)
                            }
                          }}
                        >
                          {selectedRows === filteredClients.length && filteredClients.length > 0 && (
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 tracking-wider">
                    Client Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 tracking-wider">
                    Created At
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 tracking-wider">
                    <div className="flex items-center justify-between">
                      <span>Actions</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-gray-100"
                        onClick={() => setShowFilters(!showFilters)}
                      >
                        <FilterIcon className="h-4 w-4 text-gray-600" />
                      </Button>
                    </div>
                  </th>
                </tr>

                {/* Filter Row */}
                {showFilters && (
                  <tr className="border-b border-gray-100 bg-white animate-in slide-in-from-top-2 duration-300 ease-out">
                    <th className="w-[40px] px-4 py-3"></th>
                    <th className="px-4 py-2">
                      <Input
                        value={nameFilter}
                        onChange={(e) => setNameFilter(e.target.value)}
                        className="h-7 text-xs bg-gray-50 border-gray-200 focus:bg-white w-full font-normal"
                      />
                    </th>
                    <th className="px-4 py-2">
                      <div className="flex items-center gap-1">
                        <DatePicker
                          selected={createdAtFilter ? new Date(createdAtFilter) : null}
                          onChange={(date) => setCreatedAtFilter(date ? date.toISOString().split('T')[0] : '')}
                          className="h-7 w-full rounded-md border border-input bg-gray-50 px-2 py-1 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 placeholder:font-normal"
                          placeholderText="Select date"
                          isClearable
                          showYearDropdown
                          showMonthDropdown
                          dateFormat="MMM d, yyyy"
                        />
                        {createdAtFilter && (
                          <Button
                            variant="ghost"
                            onClick={() => setCreatedAtFilter('')}
                            className="h-7 w-7 p-0 hover:bg-gray-100"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </th>
                    <th className="px-4 py-2"></th>
                  </tr>
                )}
            </thead>
            <tbody>
                {paginatedClients.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-sm text-gray-500 text-center">No results found</td>
                  </tr>
                ) : paginatedClients.map((client, index) => (
                  <tr key={client.id} className={`border-b border-gray-50 hover:bg-gray-50 ${rowSelection[index] ? 'bg-gray-50' : ''}`}>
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
                    <Link href={`/clients/${client.id}`} className="text-[#35b083] text-sm hover:underline text-left">
                      {client.name}
                    </Link>
                  </td>
                  <td className="px-3 py-2">
                    <span className="text-gray-900 text-sm">
                      {client.created_at ? (
                        <ClientDate date={client.created_at} format="short" />
                      ) : "N/A"}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                      <div className="flex items-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEdit(client)}
                              className="h-8 w-8 p-0 hover:bg-gray-100"
                            >
                              <EditIcon className="h-4 w-4 text-gray-500" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="rounded-lg">Edit Client</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDelete(client)}
                              className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="bg-red-400 text-white rounded-lg">Delete Client</TooltipContent>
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

      {/* Bulk Delete Modal */}
      <ConfirmationModal
        isOpen={bulkDeleteModalOpen}
        onClose={() => setBulkDeleteModalOpen(false)}
        onConfirm={handleBulkDeleteConfirm}
        title="Delete Selected Clients"
        message={`Are you sure you want to delete ${selectedRows} selected client${selectedRows > 1 ? 's' : ''}? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />
    </TooltipProvider>
  )
}
