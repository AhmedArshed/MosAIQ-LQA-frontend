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

  return (
    <>
      <main className="flex-1 bg-white">
        {/* Enhanced Table */}
        {isLoading ? (
          <TableSkeleton rows={8} columns={5} />
        ) : projects.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="material-icons-round text-2xl text-gray-400">folder_open</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects found</h3>
              <p className="text-gray-500 mb-4">Get started by creating your first project.</p>
              <Button 
                onClick={() => setOpen(true)}
                className="gap-2 bg-[#00ab7d] hover:bg-[#00ab7d]/90"
              >
                <Plus className="h-4 w-4" />
                Create Project
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <DataTable
          columns={filteredColumns}
          data={projects}
          onPaginationChange={handlePaginationChange}
          totalItems={totalCount}
          currentPage={page}
          pageSize={pageSize}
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