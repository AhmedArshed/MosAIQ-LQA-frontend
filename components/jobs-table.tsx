"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { MoreHorizontal, FileText, Globe, Filter as FilterIcon, Trash2, X, Eye, UserCheck, Pencil, User } from "lucide-react"
import { StatusBadge } from "./status-badge"
import { CompactStagePipeline } from "./compact-stage-pipeline"
import { StagePopup } from "./stage-popup"
import { StageDropdown } from "./jobs/enhanced-jobs-table/stage-dropdown"
import { ConfirmationModal } from "./jobs/enhanced-jobs-table/confirmation-modal"
import { EditModal } from "./jobs/enhanced-jobs-table/edit-modal"
import Link from "next/link"

interface StageData {
  name: string
  status: "completed" | "in-progress" | "pending" | "failed"
  totalTasks: number
  completedTasks: number
  agents: Array<{
    name: string
    completed: number
    total: number
  }>
}

interface Job {
  id: string
  name: string
  sourceLanguage: string
  targetLanguage: string
  language: string
  stages: StageData[]
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
}

interface PaginationInfo {
  current_page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
  has_next: boolean;
  has_previous: boolean;
  next_page: number | null;
  previous_page: number | null;
}

interface JobsTableProps {
  jobs: Job[];
  pagination?: PaginationInfo;
  pageSizeOptions?: number[];
  onPaginationChange?: (page: number, pageSize: number) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
  onOrderChange?: (orderBy: string, orderDirection: 'asc' | 'desc') => void;
  isLoading?: boolean;
}

export function JobsTable({ jobs, pagination, pageSizeOptions, onPaginationChange, searchValue, onSearchChange, orderBy, orderDirection, onOrderChange, isLoading = false }: JobsTableProps) {
  const [selectedStage, setSelectedStage] = useState<StageData | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [rowSelection, setRowSelection] = useState<Record<number, boolean>>({});
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [columnFilters, setColumnFilters] = useState<any[]>([]);

  const handleStageClick = (stage: StageData) => {
    setSelectedStage(stage);
    setIsPopupOpen(true);
  };

  // Handler for ordering (server-side only)
  const handleOrderClick = (column: string) => {
    let newDirection: 'asc' | 'desc' = 'asc';
    if (orderBy === column) {
      newDirection = orderDirection === 'asc' ? 'desc' : 'asc';
    }
    if (onOrderChange) {
      onOrderChange(column, newDirection);
    }
  };

  const selectedRows = Object.keys(rowSelection).length;
  const hasSelectedRows = selectedRows > 0;

  // Filter jobs based on column filters
  const filteredJobs = jobs.filter(job => {
    return columnFilters.every(filter => {
      switch (filter.id) {
        case 'name':
          return job.name.toLowerCase().includes(filter.value.toLowerCase());
        case 'language':
          return job.language.toLowerCase().includes(filter.value.toLowerCase());
        case 'stages':
          return job.stages.some(stage => 
            stage.name.toLowerCase().includes(filter.value.toLowerCase())
          );
        case 'status':
          return job.status.toLowerCase() === filter.value.toLowerCase();
        default:
          return true;
      }
    });
  });

  const handleEdit = (job: any) => {
    setSelectedJob(job);
    setEditModalOpen(true);
  };

  const handleDelete = (job: any) => {
    setSelectedJob(job);
    setDeleteModalOpen(true);
  };

  const handleBulkDelete = () => {
    setBulkDeleteModalOpen(true);
  };

  const handleStageAction = (stage: StageData) => {
    // Handle different stage actions based on stage name
    switch (stage.name.toLowerCase()) {
      case 'reviewer 1':
        window.open(`/review/${selectedJob?.id}`, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
        break;
      case 'translator':
        window.open(`/translator/${selectedJob?.id}`, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
        break;
      case 'reviewer 2':
        window.open(`/reviewer2/${selectedJob?.id}`, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
        break;
      case 'arbitrator':
        window.open(`/arbitrator/${selectedJob?.id}`, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
        break;
      default:
        console.log('Unknown stage:', stage.name)
    }
  };

  const currentOrderBy = orderBy;
  const currentOrderDirection = orderDirection;

  // Server provides sorted jobs, so just use jobs prop
  const displayJobs = jobs;

  // Accept pagination and handlers from props
  return (
    <>
      <Card className="rounded-lg">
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
          {columnFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-200">
              {columnFilters.map((filter) => (
                <Badge
                  key={filter.id}
                  variant="outline"
                  className="px-2 py-1 flex items-center gap-1 bg-gray-50"
                >
                  {filter.id}: {filter.value}
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setColumnFilters(prev => prev.filter(f => f.id !== filter.id));
                    }}
                    className="h-4 w-4 p-0 hover:bg-transparent ml-1"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
              {columnFilters.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setColumnFilters([]);
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear all
                </Button>
              )}
            </div>
          )}

          <div className="overflow-x-auto pb-20">
            <table className="w-full h-[calc(100vh-800px)]">
              <thead>
                {(() => {
                  const headerGroup = {
                    headers: [
                      { id: 'checkbox', isPlaceholder: false, column: { getCanSort: () => false } },
                      { id: 'name', isPlaceholder: false, column: { getCanSort: () => true, getToggleSortingHandler: () => () => handleOrderClick('name') } },
                      { id: 'language', isPlaceholder: false, column: { getCanSort: () => false } },
                      { id: 'stages', isPlaceholder: false, column: { getCanSort: () => false } },
                      { id: 'status', isPlaceholder: false, column: { getCanSort: () => false } },
                      { id: 'actions', isPlaceholder: false, column: { getCanSort: () => false } }
                    ]
                  };

                  return (
                    <>
                      {/* Column Headers */}
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="w-[40px] px-4 py-3">
                          <div className="flex items-center">
                            <div className="relative">
                              <input
                                type="checkbox"
                                className="sr-only"
                                                              checked={selectedRows === filteredJobs.length && filteredJobs.length > 0}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    const newSelection: any = {};
                                    filteredJobs.forEach((job, index) => {
                                      newSelection[index] = true;
                                    });
                                    setRowSelection(newSelection);
                                  } else {
                                    setRowSelection({});
                                  }
                                }}
                              />
                              <div className={`
                                w-5 h-5 rounded-md border-2 transition-all duration-200 ease-in-out cursor-pointer
                                ${selectedRows === filteredJobs.length && filteredJobs.length > 0
                                  ? 'bg-[#35b083] border-[#35b083] shadow-sm' 
                                  : 'bg-white border-gray-300 hover:border-[#35b083] hover:bg-gray-50'
                                }
                              `}>
                                {selectedRows === filteredJobs.length && filteredJobs.length > 0 && (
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
                          <div className="flex items-center justify-between">
                            <div
                              className="cursor-pointer select-none flex items-center gap-1"
                              onClick={() => handleOrderClick('name')}
                            >
                              Job Name
                              {currentOrderBy === 'name' && (
                                <span className="ml-1">▲</span>
                              )}
                            </div>
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                          <div className="flex items-center justify-between">
                            <div>Language</div>
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                          <div className="flex items-center justify-between">
                            <div>Stages</div>
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                          <div className="flex items-center justify-between">
                            <div>Status</div>
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                          <div className="flex items-center justify-between">
                            <div>Actions</div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:bg-gray-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowFilters(!showFilters);
                              }}
                            >
                              <FilterIcon className="h-4 w-4 text-gray-600" />
                            </Button>
                          </div>
                        </th>
                      </tr>
                      {/* Filter Row */}
                      {showFilters && (
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="w-[40px] px-4 py-2"></th> {/* Checkbox column */}
                          <th className="px-4 py-2">
                            <input
                              type="text"
                              className="border rounded px-2 py-1 text-xs w-full"
                              placeholder="Filter by name..."
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value) {
                                  setColumnFilters(prev => [...prev.filter(f => f.id !== 'name'), { id: 'name', value }]);
                                } else {
                                  setColumnFilters(prev => prev.filter(f => f.id !== 'name'));
                                }
                              }}
                            />
                          </th>
                          <th className="px-4 py-2">
                            <input
                              type="text"
                              className="border rounded px-2 py-1 text-xs w-full"
                              placeholder="Filter by language..."
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value) {
                                  setColumnFilters(prev => [...prev.filter(f => f.id !== 'language'), { id: 'language', value }]);
                                } else {
                                  setColumnFilters(prev => prev.filter(f => f.id !== 'language'));
                                }
                              }}
                            />
                          </th>
                          <th className="px-4 py-2">
                            <input
                              type="text"
                              className="border rounded px-2 py-1 text-xs w-full"
                              placeholder="Filter by stages..."
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value) {
                                  setColumnFilters(prev => [...prev.filter(f => f.id !== 'stages'), { id: 'stages', value }]);
                                } else {
                                  setColumnFilters(prev => prev.filter(f => f.id !== 'stages'));
                                }
                              }}
                            />
                          </th>
                          <th className="px-4 py-2">
                            <select
                              className="border rounded px-2 py-1 text-xs w-full"
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value && value !== 'all') {
                                  setColumnFilters(prev => [...prev.filter(f => f.id !== 'status'), { id: 'status', value }]);
                                } else {
                                  setColumnFilters(prev => prev.filter(f => f.id !== 'status'));
                                }
                              }}
                            >
                              <option value="all">All Statuses</option>
                              <option value="pending">Pending</option>
                              <option value="in-progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="on-hold">On Hold</option>
                            </select>
                          </th>
                          <th className="px-4 py-2"></th> {/* Actions column */}
                        </tr>
                      )}
                    </>
                  );
                })()}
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
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, index) => (
                            <div key={index} className="flex items-center">
                              <Skeleton className="h-6 w-6 rounded-full" />
                              {index < 4 && <Skeleton className="w-2 h-px mx-1" />}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </td>
                      <td className="px-3 py-2">
                        <Skeleton className="h-8 w-8 rounded" />
                      </td>
                    </tr>
                  ))
                ) : (
                  filteredJobs.map((job, index) => (
                    <tr key={job.id} className={`border-b border-gray-100 hover:bg-gray-50 ${rowSelection[index] ? 'bg-gray-50' : ''}`}>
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
                                }));
                              }}
                            />
                            <div className={`
                              w-5 h-5 rounded-md border-2 transition-all duration-200 ease-in-out cursor-pointer
                              ${rowSelection[index] 
                                ? 'bg-[#35b083] border-[#35b083] shadow-sm' 
                                : 'bg-white border-gray-300 hover:border-[#35b083] hover:bg-gray-50'
                              }
                            `}>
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
                          <FileText className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                          <Link href={`/jobs/${job.id}`} className="text-[#35b083] text-sm hover:underline text-left">
                            {job.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                                                             <div className="flex items-center gap-2 cursor-help">
                                 <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                 <div className="flex items-center gap-1">
                                   {job.sourceLanguage && job.targetLanguage ? (
                                     <>
                                       <Badge variant="outline" className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-700 border border-blue-200">
                                         {job.sourceLanguage.substring(0, 3).toUpperCase()}
                                       </Badge>
                                       <span className="text-gray-400 mx-1">→</span>
                                       <Badge variant="outline" className="text-xs px-2 py-0.5 bg-green-500/10 text-green-700 border border-green-200">
                                         {job.targetLanguage.substring(0, 3).toUpperCase()}
                                       </Badge>
                                     </>
                                   ) : (
                                     <span className="text-gray-900 text-sm">
                                       {job.language || 'N/A'}
                                     </span>
                                   )}
                                 </div>
                               </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="text-xs">
                                <div><strong>Source:</strong> {job.sourceLanguage || 'Not specified'}</div>
                                <div><strong>Target:</strong> {job.targetLanguage || 'Not specified'}</div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </td>
                      <td className="px-3 py-2">
                        <CompactStagePipeline stages={job.stages} onStageClick={handleStageClick} />
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(job)}
                                  className="h-8 w-8 p-0 hover:bg-gray-100"
                                >
                                  <Pencil className="h-4 w-4 text-gray-600" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
                                <p>Edit Job - Modify job details and settings</p>
                              </TooltipContent>
                            </Tooltip>
                            
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(job)}
                                  className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 text-gray-600" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
                                <p>Delete Job - Remove job from the system</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          
                          <StageDropdown
                            stages={job.stages}
                            jobId={job.id}
                            onStageClick={(stage) => {
                              setSelectedJob(job);
                              handleStageAction(stage);
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {onPaginationChange && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
              <div className="text-sm text-gray-700">
                Showing{' '}
                <strong>
                  {((pagination?.current_page || 1) - 1) * (pagination?.page_size || 10) + 1}
                </strong>{' '}
                to{' '}
                <strong>
                  {Math.min(
                    (pagination?.current_page || 1) * (pagination?.page_size || 10),
                    pagination?.total_items || filteredJobs.length
                  )}
                </strong>{' '}
                <span className="hidden sm:inline">of</span>{' '}
                <strong>{pagination?.total_items || filteredJobs.length}</strong>{' '}
                <span className="hidden sm:inline">results</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 mr-4">
                  <select
                    value={pagination?.page_size || 10}
                    onChange={(e) => {
                      const newPageSize = Number(e.target.value)
                      onPaginationChange(1, newPageSize)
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
                    onClick={() => onPaginationChange(1, pagination?.page_size || 10)}
                    disabled={pagination?.current_page === 1}
                    className="h-8 w-8 p-0"
                  >
                    {'⏮'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPaginationChange((pagination?.current_page || 1) - 1, pagination?.page_size || 10)}
                    disabled={!pagination?.has_previous}
                    className="h-8 w-8 p-0"
                  >
                    {'◀'}
                  </Button>
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {pagination?.current_page || 1} of {pagination?.total_pages || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPaginationChange((pagination?.current_page || 1) + 1, pagination?.page_size || 10)}
                    disabled={!pagination?.has_next}
                    className="h-8 w-8 p-0"
                  >
                    {'▶'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPaginationChange(pagination?.total_pages || 1, pagination?.page_size || 10)}
                    disabled={pagination?.current_page === pagination?.total_pages}
                    className="h-8 w-8 p-0"
                  >
                    {'⏭'}
                  </Button>
                </nav>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <StagePopup stage={selectedStage} isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />

      {/* Modals */}
      <EditModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={(data) => {
          console.log('Saving job:', selectedJob?.id, data)
          // Handle save logic here
        }}
        data={selectedJob}
      />

      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => {
          console.log('Deleting job:', selectedJob?.id)
          // Handle delete logic here
        }}
        title="Delete Job"
        message={`Are you sure you want to delete "${selectedJob?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmationModal
        isOpen={bulkDeleteModalOpen}
        onClose={() => setBulkDeleteModalOpen(false)}
        onConfirm={() => {
          console.log('Deleting selected jobs:', Object.keys(rowSelection).map(index => jobs[parseInt(index)]?.id))
          // Handle bulk delete logic here
        }}
        title="Delete Selected Jobs"
        message={`Are you sure you want to delete ${selectedRows} selected job${selectedRows > 1 ? 's' : ''}? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />
    </>
  );
}
