"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, FileText, Globe } from "lucide-react"
import { StatusBadge } from "./status-badge"
import { ProgressBar } from "./progress-bar"
import { StagePipeline } from "./stage-pipeline"
import { StagePopup } from "./stage-popup"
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
  language: string
  stages: StageData[]
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
  progress: number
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
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
  onOrderChange?: (orderBy: string, orderDirection: 'asc' | 'desc') => void;
}

export function JobsTable({ jobs, pagination, pageSizeOptions, onPageChange, onPageSizeChange, searchValue, onSearchChange, orderBy, orderDirection, onOrderChange }: JobsTableProps) {
  const [selectedStage, setSelectedStage] = useState<StageData | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [internalPageSize, setInternalPageSize] = useState(10);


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

  const currentOrderBy = orderBy;
  const currentOrderDirection = orderDirection;

  // Server provides sorted jobs, so just use jobs prop
  const displayJobs = jobs;

  // Accept pagination and handlers from props
  return (
    <>
      <Card className="rounded-lg">
        <CardContent className="p-0">
          {/* Search input */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gray-50">
            <input
              type="text"
              className="border rounded px-2 py-1 text-sm w-full max-w-xs"
              placeholder="Search jobs..."
              value={searchValue}
              onChange={e => {
                if (onSearchChange) onSearchChange(e.target.value);
              }}
            />
          </div>

{/* Pagination Controls */}
          {typeof window !== 'undefined' && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50">
              {/* Summary */}
              <div className="text-xs text-gray-600">
                {pagination ? (
                  <>
                    Showing <b>{(pagination.current_page - 1) * pagination.page_size + 1}</b>-
                    <b>{Math.min(pagination.current_page * pagination.page_size, pagination.total_items)}</b> of <b>{pagination.total_items}</b> jobs
                  </>
                ) : (
                  <>Showing all jobs</>
                )}
              </div>

              {/* Page size selection */}
              <div className="flex items-center gap-2">
                <span className="text-xs">Rows per page:</span>
                <select
                  className="border rounded px-1 py-0.5 text-xs"
                  value={pagination?.page_size || internalPageSize}
                  onChange={e => {
                    const size = Number(e.target.value);
                    setInternalPageSize(size);
                    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, 0);
                    if (typeof onPageSizeChange === 'function') onPageSizeChange(size);
                  }}
                >
                  {(pageSizeOptions || [10, 20, 50, 100]).map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>

              {/* Pagination buttons */}
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  disabled={!pagination || pagination.current_page === 1}
                  onClick={() => onPageChange && pagination && onPageChange(1)}
                >
                  First
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  disabled={!pagination || !pagination.has_previous}
                  onClick={() => onPageChange && pagination && onPageChange(pagination.current_page - 1)}
                >
                  Prev
                </Button>
                <span className="text-xs px-2">
                  Page <b>{pagination ? pagination.current_page : 1}</b> of <b>{pagination ? pagination.total_pages : 1}</b>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  disabled={!pagination || !pagination.has_next}
                  onClick={() => onPageChange && pagination && onPageChange(pagination.current_page + 1)}
                >
                  Next
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  disabled={!pagination || pagination.current_page === pagination.total_pages}
                  onClick={() => onPageChange && pagination && onPageChange(pagination.total_pages)}
                >
                  Last
                </Button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full h-[calc(100vh-800px)]">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th
                    className="text-left px-3 py-2 font-medium text-gray-600 text-xs cursor-pointer select-none hover:underline  w-[200px]"
                    onClick={() => handleOrderClick('name')}
                  >
                    Job Name
                    {currentOrderBy === 'name' && (
                      <span className="ml-1 inline-block align-middle">
                        {currentOrderDirection === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs  w-[200px]">Language</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs  w-[200px]">Stages</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs  w-[200px]">Status</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs  w-[200px]">Progress</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody>
                {displayJobs.map((job) => (
                  <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                        <Link href={`/jobs/${job.id}`} className="text-[#35b083] text-sm hover:underline text-left">
                          {job.name}
                        </Link>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="text-gray-900 text-sm">{job.language}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <StagePipeline stages={job.stages} onStageClick={handleStageClick} />
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <ProgressBar progress={job.progress} className="w-12" />
                        <span className="text-xs text-gray-600 w-8">{job.progress}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2"></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          
        </CardContent>
      </Card>

      <StagePopup stage={selectedStage} isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </>
  );
}
