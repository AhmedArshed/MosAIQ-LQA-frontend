"use client"

import { useState, useEffect } from "react"
import { getClients } from '@/services/clientService'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { NewProjectDialog } from "@/components/projects/new-project-dialog"
import { useProjectList } from '@/reactQuery/hooks/useProjectList'
import { useJobStats } from '@/reactQuery/hooks/useJobStats'
import { columns } from '@/components/projects/enhanced-table/columns'
import { DataTable } from '@/components/projects/enhanced-table/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import { TableSkeleton } from '@/components/projects/enhanced-table/table-skeleton'

function Dashboard() {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined)
  const [ordering, setOrdering] = useState<string | undefined>(undefined)
  const [clientId, setClientId] = useState<number | undefined>(undefined)
  const [clients, setClients] = useState<any[]>([])

  // Debounce effect for search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 200)
    return () => clearTimeout(handler)
  }, [searchQuery])

  // Fetch all clients for filter dropdown
  useEffect(() => {
    getClients().then(res => {
      setClients(res.data || [])
    })
  }, [])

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

  // Get job statistics for all projects
  const { data: jobStats = { total_jobs: 0, in_progress: 0, completed: 0, pending: 0 }, isLoading: jobsLoading } = useJobStats()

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
      <main className="flex-1 p-4">
        {/* Header */}
        <div className="flex items-center justify-end mb-4">
          <Button 
            size="sm" 
            className="gap-2 bg-[#00A875] hover:bg-[#00A875]/90" 
            onClick={() => setOpen(true)}
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
          <NewProjectDialog open={open} onOpenChange={setOpen} />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {isLoading ? (
            // Loading skeletons
            [...Array(3)].map((_, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-lg flex-shrink-0" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-12 mb-1" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <>
              <Card className="p-4 bg-white border border-gray-200 rounded-[14px] shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#35b083] transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-200">
                    <span className="material-icons-round text-emerald-700 text-xl">folder_special</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
                    <p className="text-sm text-gray-600">Total Projects</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4 bg-white border border-gray-200 rounded-[14px] shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#35b083] transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-200">
                    <span className="material-icons-round text-emerald-700 text-xl">pending_actions</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{jobStats.in_progress}</p>
                    <p className="text-sm text-gray-600">Jobs in Progress</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4 bg-white border border-gray-200 rounded-[14px] shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#35b083] transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-200">
                    <span className="material-icons-round text-emerald-700 text-xl">task_alt</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{jobStats.completed}</p>
                    <p className="text-sm text-gray-600">Completed Jobs</p>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>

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
                  className="gap-2 bg-[#00A875] hover:bg-[#00A875]/90"
                >
                  <Plus className="h-4 w-4" />
                  Create Project
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <DataTable
            columns={columns}
            data={projects}
            onPaginationChange={handlePaginationChange}
            totalItems={totalCount}
            currentPage={page}
            pageSize={pageSize}
          />
        )}
      </main>
    </>
  )
}

export default Dashboard