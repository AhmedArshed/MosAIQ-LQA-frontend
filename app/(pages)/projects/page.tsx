"use client"
 

import { useState, useEffect } from "react"
import { getClients } from '@/services/clientService'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Filter, Plus, Clock, Building2, Folder } from "lucide-react"
import { errorNotify } from "@/components/CustomToaster"
import { NewProjectDialog } from "@/components/projects/new-project-dialog"
import { Project } from '@/services/projectService'
import { formatTimestamp } from '@/lib/utils'
import Link from "next/link"
import { useProjectList } from '@/reactQuery/hooks/useProjectList'
import { SearchableDropdown } from "@/components/projects/SearchableDropdown"

function Dashboard() {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  // Add more filter states as needed

  // Example: status, is_active, ordering, client
  const [status, setStatus] = useState<string | undefined>(undefined)
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined)
  const [ordering, setOrdering] = useState<string | undefined>(undefined)
  const [clientId, setClientId] = useState<number | undefined>(undefined)
  const [clients, setClients] = useState<{ id: number; user_info: { display_name?: string }; display_name?: string }[]>([]);
  const [clientSearch, setClientSearch] = useState("");

   // Sorting logic
  const [sortField, setSortField] = useState<string | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Update ordering string for API
  useEffect(() => {
    if (sortField) {
      setOrdering(sortDirection === 'asc' ? sortField : `-${sortField}`);
    } else {
      setOrdering(undefined);
    }
  }, [sortField, sortDirection]);

  // Helper for toggling sort
  function handleSort(field: string) {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setPage(1);
  }

  // Fetch all clients for filter dropdown
  useEffect(() => {
    getClients().then(res => {
      setClients(res.data || []);
    });
  }, []);



  // Use new API response shape from useProjectList

  // Debounce effect for search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 200);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjectList({
    search: debouncedSearch || undefined,
    status: status || undefined,
    is_active: isActive,
    ordering: ordering || undefined,
    client: clientId,
    page,
    page_size: pageSize,
  });

  const projects = data?.projects || [];
  const pagination = data?.pagination;
  const totalCount = pagination?.total_items ?? projects.length;
  const totalPages = pagination?.total_pages ?? Math.max(1, Math.ceil(totalCount / pageSize));
  const filteredProjects = projects;


  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading projects...</div>;
  }
  if (isError) {
    return <div className="p-8 text-center text-red-500">Error loading projects.</div>;
  }

  return (
    <>
      {/* Content */}
      <main className="flex-1 p-4">
        {/* Controls */}

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-sm text-gray-600">All Projects</span>
              <Badge variant="secondary" className="bg-gray-100 text-xs h-5">
                {totalCount}
              </Badge>
            </div>
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-[#00A875]"
              style={{ minWidth: 180 }}
            />
            <select
              value={status || ''}
              onChange={e => {
                setStatus(e.target.value || undefined);
                setPage(1);
              }}
              className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-[#00A875]"
              style={{ minWidth: 100 }}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <SearchableDropdown
              clients={clients.map(c => ({
                ...c,
                display_name: c.user_info?.display_name || c.display_name || `Client #${c.id}`,
                user_info: {
                  ...c.user_info,
                  display_name: c.user_info?.display_name || c.display_name || `Client #${c.id}`,
                }
              }))}
              selectedClientId={clientId}
              setSelectedClientId={setClientId}
              setPage={setPage}
            />
            {/* <Button variant="outline" size="sm" className="h-7 text-xs bg-transparent">
              <Filter className="w-3 h-3 mr-1" />
              Filter
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs bg-transparent">
              Group
            </Button> */}
          </div>
          <Button size="sm" className="gap-2 bg-[#00A875] hover:bg-[#00A875]/90" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
          <NewProjectDialog open={open} onOpenChange={setOpen} />
        </div>

        {/* Pagination summary and controls */}
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs text-gray-600">
            Page {page} of {totalPages} | Showing {(page - 1) * pageSize + 1}
            -{Math.min(page * pageSize, totalCount)} of {totalCount} projects
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="pageSize" className="text-xs text-gray-600">Rows per page:</label>
            <select
              id="pageSize"
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="border rounded px-2 py-1 text-xs"
            >
              {[5, 10, 20, 50, 100].map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs px-2"
              onClick={() => setPage(1)}
              disabled={page === 1}
            >
              ⏮ First
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs px-2"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              ◀ Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs px-2"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next ▶
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs px-2"
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
            >
              Last ⏭
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <Card className="p-3">
            <CardContent className="p-0">
              <div className="text-2xl font-bold text-gray-900">{filteredProjects.filter(project => project.status.toLocaleLowerCase() === 'active').length}</div>
              <div className="text-xs text-gray-600 mb-1">Active Projects</div>
              <div className="text-xs text-[#35b083]">+2 from last month</div>
            </CardContent>
          </Card>
          <Card className="p-3">
            <CardContent className="p-0">
              <div className="text-2xl font-bold text-gray-900">45</div>
              <div className="text-xs text-gray-600 mb-1">Jobs in Progress</div>
              <div className="text-xs text-[#35b083]">+5 from last week</div>
            </CardContent>
          </Card>
          <Card className="p-3">
            <CardContent className="p-0">
              <div className="text-2xl font-bold text-gray-900">238</div>
              <div className="text-xs text-gray-600 mb-1">Completed Jobs</div>
              <div className="text-xs text-[#35b083]">+26 from last month</div>
            </CardContent>
          </Card>
        </div>

        {/* Projects Table */}
        <Card className="flex-1 flex flex-col">
          <CardContent className="p-0 flex-1 flex flex-col">
            <div className="overflow-auto max-h-[calc(100vh-250px)]">
              <table className="w-full">
                <thead className="border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th
                      className="text-left px-3 py-2 font-medium text-gray-600 text-xs cursor-pointer select-none w-[200px]"
                      onClick={() => handleSort('project_name')}
                    >
                      Project Name
                      {sortField === 'project_name' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '▲' : '▼'}</span>
                      )}
                    </th>
                    <th
                      className="text-left px-3 py-2 font-medium text-gray-600 text-xs cursor-pointer select-none w-[200px]"
                      onClick={() => handleSort('client')}
                    >
                      Client
                      {sortField === 'client' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '▲' : '▼'}</span>
                      )}
                    </th>
                    <th
                      className="text-left px-3 py-2 font-medium text-gray-600 text-xs cursor-pointer select-none w-[200px]"
                      onClick={() => handleSort('created_at')}
                    >
                      Created On
                      {sortField === 'created_at' && (
                        <span className="ml-1">{sortDirection === 'asc' ? '▲' : '▼'}</span>
                      )}
                    </th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs w-[200px]">Languages</th>
                    <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs w-[200px]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Folder className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                          <Link
                            href={`/projects/${project.id}`}
                            className="text-[#35b083] text-sm hover:underline text-left"
                          >
                            {project.project_name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <span className="text-[#35b083] text-sm">{project.client?.user_info?.display_name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <span className="text-gray-600 text-sm">{formatTimestamp(project.created_at)}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground h-4 px-1 text-xs bg-gray-100 border-gray-300">{project.source_languages[0].code}</div>
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right h-2 w-2 text-gray-400"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
                          {project.source_languages.map((lang: { id: number; name: string; code: string }, langIndex: number) => (
                            <Badge key={langIndex} variant="secondary" className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-secondary/80 h-4 px-1 text-xs bg-[#00A875]/10 text-[#00A875] border-[#00A875]/20">
                              {lang.code}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        {project.status.toLocaleLowerCase() === 'active' ? (
                          <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 h-4 px-2 text-xs bg-[#00A875] text-white" data-v0-t="badge">Active</div>
                        ) : project.status.toLocaleLowerCase() === 'inactive' ? (
                          <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 h-4 px-2 text-xs bg-orange-100 text-orange-700" data-v0-t="badge">Inactive</div>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </>
  )
}


export default Dashboard