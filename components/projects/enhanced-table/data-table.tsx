"use client"

import React, { useState, useEffect } from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { X, Filter as FilterIcon, Trash2 } from 'lucide-react'
import { TextFilter, NumberFilter, DateRangeFilter, StatusFilter, LanguageFilter, ActionFilter, SegmentStatusFilter } from './filters'
import { ConfirmationModal } from './confirmation-modal'
import { EditModal } from './edit-modal'
import { ActionButtons } from './action-buttons'
import { deleteProject } from '@/services/projectService'
import { toast } from 'sonner'


interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  onPaginationChange?: (page: number, pageSize: number) => void
  onFiltersChange?: (filters: { id: string; value: any }[]) => void
  totalItems?: number
  currentPage?: number
  pageSize?: number
  defaultShowFilters?: boolean
  manualFiltering?: boolean
  emptyMessage?: string
  selectable?: boolean
  isLoading?: boolean
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onPaginationChange,
  onFiltersChange,
  totalItems,
  currentPage = 1,
  pageSize = 10,
  defaultShowFilters = false,
  manualFiltering = false,
  emptyMessage = 'No results found',
  selectable = true,
  isLoading = false,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [showFilters, setShowFilters] = useState(defaultShowFilters)
  const [rowSelection, setRowSelection] = useState({})
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<any>(null)

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: (updater) => {
      // Update internal state
      // @ts-ignore - updater can be function or value
      const next = typeof updater === 'function' ? updater(columnFilters) : updater
      setColumnFilters(next)
      // Notify parent for manual server-side filtering
      if (manualFiltering && onFiltersChange) {
        const simple = (next as ColumnFiltersState).map((f: any) => ({ id: f.id, value: f.value }))
        onFiltersChange(simple)
      }
    },
    ...(manualFiltering ? {} : { getFilteredRowModel: getFilteredRowModel() }),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
    enableRowSelection: selectable,
    onRowSelectionChange: setRowSelection,
    manualPagination: true,
    pageCount: Math.ceil((totalItems || 0) / pageSize),
  })

  // Update pagination when controlled props change
  useEffect(() => {
    table.setPageSize(pageSize)
    table.setPageIndex(currentPage - 1)
  }, [table, currentPage, pageSize])

  // Sync defaultShowFilters when it changes
  useEffect(() => {
    setShowFilters(defaultShowFilters)
  }, [defaultShowFilters])

  const renderColumnFilter = (column: any) => {
    const columnId = column.id as string

    switch (columnId) {
      case 'created_at':
        return <DateRangeFilter column={column} table={table} />
      case 'segment_order':
        return <NumberFilter column={column} table={table} />
      case 'status':
        return <StatusFilter column={column} table={table} />
      case 'action':
        return <ActionFilter column={column} table={table} />
      case 'segment_status':
        return <SegmentStatusFilter column={column} table={table} />
      case 'source_languages':
        return <LanguageFilter column={column} table={table} />
      case 'client.name':
        return <TextFilter column={column} table={table} />
      default:
        return <TextFilter column={column} table={table} />
    }
  }

  const selectedRows = (manualFiltering ? table.getSelectedRowModel().rows : table.getFilteredSelectedRowModel().rows)
  const hasSelectedRows = selectedRows.length > 0

  const handleEdit = (project: any) => {
    setSelectedProject(project)
    setEditModalOpen(true)
  }

  const handleEditSave = (updatedProject: any) => {
    // Close modal and refresh the page to show updated data
    setEditModalOpen(false)
    setSelectedProject(null)
    if (typeof window !== 'undefined') window.location.reload()
  }

  const handleDelete = async (project: any) => {
    setSelectedProject(project)
    setDeleteModalOpen(true)
  }

  const confirmDelete = async () => {
    if (!selectedProject) return
    try {
      const res = await deleteProject(Number(selectedProject.id))
      if (res.success) {
        toast.success(res.message || 'Project deleted successfully')
        setDeleteModalOpen(false)
        setSelectedProject(null)
        // Refresh list - naive reload; can be replaced with refetch callback
        if (typeof window !== 'undefined') window.location.reload()
      } else {
        toast.error(res.message || 'Failed to delete project')
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to delete project')
    }
  }

  const handleBulkDelete = () => {
    setBulkDeleteModalOpen(true)
  }

  const confirmBulkDelete = async (ids: number[]) => {
    try {
      const results = await Promise.all(ids.map(id => deleteProject(id)))
      const success = results.filter(r => r.success).length
      const fail = results.length - success
      if (success > 0) toast.success(`${success} project(s) deleted${fail ? `, ${fail} failed` : ''}`)
      if (fail && !success) toast.error('Failed to delete selected projects')
      if (success) if (typeof window !== 'undefined') window.location.reload()
    } catch (e: any) {
      toast.error(e?.message || 'Failed to delete selected projects')
    }
  }

  return (
    <div className="border-l border-r border-gray-100 bg-white text-card-foreground shadow-sm overflow-hidden">
      {/* Bulk Actions Toolbar */}
      {selectable && hasSelectedRows && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100 animate-in slide-in-from-top-2 duration-300 ease-out">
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
      {columnFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-100 animate-in slide-in-from-top-2 duration-300 ease-out">
          {columnFilters.map((filter) => {
            let displayValue = filter.value;
            if (filter.id === 'created_at' && Array.isArray(filter.value)) {
              const [start, end] = filter.value as [Date, Date];
              displayValue = `${start?.toLocaleDateString() || ''} - ${end?.toLocaleDateString() || ''}`;
            }

            return (
              <Badge
                key={filter.id}
                variant="outline"
                className="px-2 py-1 flex items-center gap-1 bg-gray-50"
              >
                {filter.id}: {String(displayValue)}
                <Button
                  variant="ghost"
                  onClick={() => {
                    const column = table.getColumn(filter.id)
                    if (column) column.setFilterValue(undefined)
                  }}
                  className="h-4 w-4 p-0 hover:bg-transparent ml-1"
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            );
          })}
          {columnFilters.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setColumnFilters([])
              }}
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
            {table.getHeaderGroups().map((headerGroup) => (
              <React.Fragment key={headerGroup.id}>
                {/* Column Headers */}
                <tr className="border-b border-gray-100 bg-white">
                  {selectable && (
                    <th className="w-[40px] px-4 py-2">
                      <div className="flex items-center">
                        <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={table.getIsAllRowsSelected()}
                            onChange={table.getToggleAllRowsSelectedHandler()}
                          />
                          <div 
                            className={`
                              w-5 h-5 rounded-md border-2 transition-all duration-200 ease-in-out cursor-pointer
                              ${table.getIsAllRowsSelected()
                                ? 'bg-[#00ab7d] border-[#00ab7d] shadow-sm' 
                                : 'bg-white border-gray-300 hover:border-[#00ab7d] hover:bg-gray-50'
                              }
                            `}
                            onClick={() => {
                              if (table.getIsAllRowsSelected()) {
                                table.toggleAllRowsSelected(false);
                              } else {
                                table.toggleAllRowsSelected(true);
                              }
                            }}
                          >
                            {table.getIsAllRowsSelected() && (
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
                  )}
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider"
                    >
                      <div className="flex items-center justify-between">
                        {header.isPlaceholder ? null : (
                          <div
                            className={
                              header.column.getCanSort()
                                ? 'cursor-pointer select-none flex items-center gap-1 group'
                                : ''
                            }
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            <span className="text-gray-400 group-hover:text-gray-600">
                              {{
                                asc: ' ▲',
                                desc: ' ▼',
                              }[header.column.getIsSorted() as string] ?? ''}
                            </span>
                          </div>
                        )}
                        {header.id === headerGroup.headers[headerGroup.headers.length - 1].id && (
                          <Button
                            variant={showFilters ? "secondary" : "outline"}
                            size="sm"
                            onClick={() => setShowFilters(!showFilters)}
                            className={`h-7 w-7 p-0 bg-white hover:bg-gray-50 transition-all duration-200 ${showFilters ? 'shadow-sm ring-1 ring-gray-200 bg-gray-50' : ''}`}
                          >
                            <FilterIcon className="h-4 w-4 text-gray-600" />
                            {columnFilters.length > 0 && (
                              <Badge 
                                variant="secondary" 
                                className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-gray-600 text-white"
                              >
                                {columnFilters.length}
                              </Badge>
                            )}
                          </Button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
                {/* Filter Row */}
                {showFilters && (
                  <tr key={`${headerGroup.id}-filters`} className="border-b border-gray-100 bg-white animate-in slide-in-from-top-2 duration-300 ease-out">
                    {selectable && <th className="w-[40px] px-4 py-2"></th>}
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-4 py-2 text-left text-xs font-medium text-gray-900 tracking-wider">
                        <div className="min-w-[150px]">
                          {header.column.getCanFilter() ? renderColumnFilter(header.column) : null}
                        </div>
                      </th>
                    ))}
                  </tr>
                )}
              </React.Fragment>
            ))}
          </thead>
          <tbody className="bg-white divide-y divide-gray-50">
            {isLoading ? (
              // Loading skeleton rows
              [...Array(pageSize > 10 ? 10 : pageSize)].map((_, index) => (
                <tr key={`skeleton-${index}`} className="border-b border-gray-50">
                  {selectable && (
                    <td className="w-[40px] px-4 py-3">
                      <Skeleton className="h-4 w-4 rounded" />
                    </td>
                  )}
                  {table.getAllLeafColumns().map((column, colIndex) => (
                    <td key={`skeleton-${index}-${colIndex}`} className="px-4 py-3">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={table.getAllLeafColumns().length + (selectable ? 1 : 0)}
                  className="px-4 py-8 text-sm text-gray-500 text-center"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={`border-b border-gray-50 hover:bg-gray-50 transition-colors duration-150 ${row.getIsSelected() ? 'bg-gray-50' : ''}`}
              >
                {selectable && (
                  <td className="w-[40px] px-4 py-3">
                    <div className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={row.getIsSelected()}
                          onChange={row.getToggleSelectedHandler()}
                        />
                        <div 
                          className={`
                            w-5 h-5 rounded-md border-2 transition-all duration-200 ease-in-out cursor-pointer
                            ${row.getIsSelected() 
                              ? 'bg-[#00ab7d] border-[#00ab7d] shadow-sm' 
                              : 'bg-white border-gray-300 hover:border-[#00ab7d] hover:bg-gray-50'
                            }
                          `}
                          onClick={() => {
                            row.toggleSelected();
                          }}
                        >
                          {row.getIsSelected() && (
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
                )}
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 text-sm text-gray-600">
                    {cell.column.id === 'actions' ? (
                      <ActionButtons
                        onEdit={() => handleEdit(row.original)}
                        onDelete={() => handleDelete(row.original)}
                      />
                    ) : (
                      flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 bg-white sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <span className="hidden sm:inline">Showing</span>{' '}
            <strong>
              {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
            </strong>{' '}
            <span className="hidden sm:inline">to</span>{' '}
            <strong>
              {Math.min(
                (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                totalItems || 0
              )}
            </strong>{' '}
            <span className="hidden sm:inline">of</span>{' '}
            <strong>{totalItems}</strong>{' '}
            <span className="hidden sm:inline">results</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 mr-4">
              <select
                value={table.getState().pagination.pageSize}
                onChange={(e) => {
                  const newPageSize = Number(e.target.value)
                  onPaginationChange?.(1, newPageSize)
                }}
                className="h-8 text-sm border-gray-200 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <option key={pageSize} value={pageSize}>
                    {pageSize} rows
                  </option>
                ))}
              </select>
            </div>
            <nav className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPaginationChange?.(1, pageSize)}
                disabled={!table.getCanPreviousPage()}
                className="h-8 w-8 p-0"
              >
                {'⏮'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPaginationChange?.(currentPage - 1, pageSize)}
                disabled={!table.getCanPreviousPage()}
                className="h-8 w-8 p-0"
              >
                {'◀'}
              </Button>
              <span className="px-3 py-1 text-sm text-gray-700">
                Page {currentPage} of {table.getPageCount()}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPaginationChange?.(currentPage + 1, pageSize)}
                disabled={!table.getCanNextPage()}
                className="h-8 w-8 p-0"
              >
                {'▶'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPaginationChange?.(table.getPageCount(), pageSize)}
                disabled={!table.getCanNextPage()}
                className="h-8 w-8 p-0"
              >
                {'⏭'}
              </Button>
            </nav>
          </div>
        </div>
      </div>

      {/* Modals */}
      <EditModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleEditSave}
        data={selectedProject}
      />

      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${selectedProject?.project_name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmationModal
        isOpen={bulkDeleteModalOpen}
        onClose={() => setBulkDeleteModalOpen(false)}
        onConfirm={() => confirmBulkDelete(selectedRows.map(row => Number((row.original as any).id)))}
        title="Delete Selected Projects"
        message={`Are you sure you want to delete ${selectedRows.length} selected project${selectedRows.length > 1 ? 's' : ''}? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />
    </div>
  )
}