"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus } from "lucide-react"
import { NewProjectDialog } from "@/components/projects/new-project-dialog"
import { useProjectList } from '@/reactQuery/hooks/useProjectList'
import { columns } from '@/components/projects/enhanced-table/columns'
import { DataTable } from '@/components/projects/enhanced-table/data-table'
import { TableSkeleton } from '@/components/projects/enhanced-table/table-skeleton'
import { useAppSelector } from '@/store/hooks'

function Dashboard() {
  const [open, setOpen] = useState(false)
  const currentUser = useAppSelector((s) => s.auth.user)
  
  // Filter out actions column for client users
  const filteredColumns = useMemo(() => {
    if (currentUser?.role === 'client') {
      return columns.filter(col => (col as any).id !== 'actions')
    }
    return columns
  }, [currentUser?.role])
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined)
  const [ordering, setOrdering] = useState<string | undefined>(undefined)
  const [clientId, setClientId] = useState<number | undefined>(undefined)
  
  // New filter states for backend API
  const [createdBy, setCreatedBy] = useState<string | undefined>(undefined)
  const [clientName, setClientName] = useState<string | undefined>(undefined)
  const [createdAtFrom, setCreatedAtFrom] = useState<string | undefined>(undefined)
  const [createdAtTo, setCreatedAtTo] = useState<string | undefined>(undefined)
  const [languages, setLanguages] = useState<string | undefined>(undefined)

  // Debounce effect for search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 200)
    return () => clearTimeout(handler)
  }, [searchQuery])

  // Listen for new project button click from header
  useEffect(() => {
    const handleNewProjectClick = () => {
      setOpen(true)
    }
    
    window.addEventListener('newProjectClick', handleNewProjectClick)
    return () => window.removeEventListener('newProjectClick', handleNewProjectClick)
  }, [])

  // Note: Clients list is lazy-loaded within the New Project modal when opened

  const {
    data,
    isLoading,
    isError,
  } = useProjectList({
    search: debouncedSearch || undefined,
    created_by: createdBy,
    client_name: clientName,
    created_at_from: createdAtFrom,
    created_at_to: createdAtTo,
    languages: languages,
    status: status || undefined,
    is_active: isActive,
    ordering: ordering || undefined,
    client: clientId,
    page,
    page_size: pageSize,
  })


  const projects = data?.projects || []
  const pagination = data?.pagination
  const totalCount = pagination?.total_items ?? projects.length

  if (isError) {
    return <div className="p-8 text-center text-red-500">Error loading projects.</div>
  }

  const handlePaginationChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const handleFiltersChange = (filters: { id: string; value: any }[]) => {
    // Reset to first page when filters change
    setPage(1)
    
    // Map filter IDs to state setters
    filters.forEach(filter => {
      const value = filter.value
      const isEmpty = value === '' || value === null || value === undefined
      
      switch (filter.id) {
        case 'search':
          setSearchQuery(isEmpty ? '' : value)
          break
        case 'created_by':
          setCreatedBy(isEmpty ? undefined : value)
          break
        case 'client_name':
          setClientName(isEmpty ? undefined : value)
          break
        case 'created_at_from':
          setCreatedAtFrom(isEmpty ? undefined : (value ? value[0]?.toISOString().split('T')[0] : undefined))
          break
        case 'created_at_to':
          setCreatedAtTo(isEmpty ? undefined : (value ? value[1]?.toISOString().split('T')[0] : undefined))
          break
        case 'languages':
          setLanguages(isEmpty ? undefined : value)
          break
        case 'status':
          setStatus(isEmpty ? undefined : value)
          break
        case 'is_active':
          setIsActive(value === 'all' ? undefined : (value === 'active' ? true : (value === 'inactive' ? false : undefined)))
          break
        case 'ordering':
          setOrdering(isEmpty ? undefined : value)
          break
        case 'client':
          setClientId(isEmpty ? undefined : Number(value))
          break
      }
    })
  }

  return (
    <>
      <main className="flex-1 bg-white">
        {/* Enhanced Table */}
        {isLoading ? (
          <TableSkeleton rows={8} columns={5} />
        ) : (
          <DataTable
            columns={filteredColumns}
            data={projects}
            onPaginationChange={handlePaginationChange}
            onFiltersChange={handleFiltersChange}
            totalItems={totalCount}
            currentPage={page}
            pageSize={pageSize}
            manualFiltering={true}
            hideCheckboxes={currentUser?.role === 'client'}
          />
        )}
      </main>
      
      <NewProjectDialog 
        open={open} 
        onOpenChange={setOpen} 
        existingProjects={projects.map(p => ({ name: p.project_name }))}
      />
    </>
  )
}

export default Dashboard