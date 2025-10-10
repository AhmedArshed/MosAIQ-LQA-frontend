"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RotateCcw, X, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ConfirmationModal } from "@/components/users/enhanced-users-table/confirmation-modal"
import { Skeleton } from "@/components/ui/skeleton"
import { apiRequest } from "@/services/api"
import { toast } from "sonner"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Types
interface QueueJob {
  id: number
  jobName: string
  projectName: string
  createdBy: string
  segments: { completed: number; total: number }
  estimatedTime: string | null
  progress: number
  status: "running" | "pending"
  position: number
  queueEntryId?: number
}

interface CurrentProcessing {
  job_id: number
  job_name: string
  project_name: string
  started_at: string
  position: number
  total_segments: number
  completed_segments: number
  pending_segments: number
  percentage: number
  eta_minutes: number | null
}

interface PendingJob {
  job_id: number
  job_name: string
  project_name: string
  priority: number
  position: number
  created_at: string
  queue_entry_id: number
  total_segments: number
}

interface QueueStatusResponse {
  success: boolean
  queue_status: {
    total_pending: number
    total_processing: number
    total_completed: number
    total_failed: number
    current_processing: CurrentProcessing | null
    next_in_queue: number
  }
  pending_jobs: PendingJob[]
}

// Sortable Job Row Component for Queue
interface SortableJobRowProps {
  job: any
  index: number
  onRetry: (jobId: number) => void
  onCancel: (jobId: number) => void
  isRunning?: boolean
}

function SortableJobRow({ job, index, onRetry, onCancel, isRunning = false }: SortableJobRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between gap-0 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow ${
        isRunning ? 'border-green-200 bg-green-50' : ''
      }`}
    >
      <div className="flex items-center gap-0">
        {/* Drag Handle - only for pending jobs */}
        {!isRunning && (
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 mr-4"
          >
            <GripVertical className="w-5 h-5" />
          </div>
        )}

        {/* Sort Number */}
        <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 mr-4">
          {index + 1}
        </div>

        {/* First Column: Job name, Project name, Progress */}
        <div className="w-[320px] min-w-[280px]">
          <h3 className="text-sm font-semibold text-gray-900 mb-0.5 truncate">{job.jobName}</h3>
          <p className="text-xs text-gray-600 mb-1 truncate">{job.projectName}</p>
          <div className="w-full space-y-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-gray-500">Progress</span>
              <span className="text-[11px] font-medium text-gray-700">{job.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  isRunning ? 'bg-green-500' : 'bg-[#00ab7d]'
                }`}
                style={{ width: `${job.progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-12 w-px bg-gray-200 mx-8"></div>

        {/* Second Column: Created by, Segments, ETA */}
        <div className="w-[220px] min-w-[180px]">
          <div className="grid grid-cols-[auto,1fr] gap-x-2 gap-y-1 text-xs text-gray-700">
            <div>Created by :</div>
            <div className="text-gray-900 font-medium lowercase">{String(job.createdBy || '').toLowerCase()}</div>
            <div>Segments:</div>
            <div>{job.segments.completed}/{job.segments.total}</div>
            {isRunning && (
              <>
                <div>Estimated time:</div>
                <div>{job.estimatedTime || '12m'}</div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 ml-auto">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onRetry(job.id)}
              className="h-8 w-8"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="bg-white text-gray-900 text-xs rounded-lg border border-gray-200 shadow-sm">
            Retry
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onCancel(job.id)}
              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <X className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="bg-red-400 text-white text-xs rounded-lg">
            Cancel
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

export default function JobsQueuePage() {
  const [queueJobs, setQueueJobs] = useState<QueueJob[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [jobToCancel, setJobToCancel] = useState<QueueJob | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const fetchQueueStatus = async () => {
    try {
      setIsLoading(true)
      const response: QueueStatusResponse = await apiRequest('/jobs/ai-processing/queue/status/', 'GET')
      
      if (response.success) {
        const jobs: QueueJob[] = []

        // Add current processing job if exists
        if (response.queue_status.current_processing) {
          const currentJob = response.queue_status.current_processing
          jobs.push({
            id: currentJob.job_id,
            jobName: currentJob.job_name,
            projectName: currentJob.project_name,
            createdBy: 'Admin', // Default, as not provided in API
            segments: {
              completed: currentJob.completed_segments,
              total: currentJob.total_segments
            },
            estimatedTime: currentJob.eta_minutes ? `${currentJob.eta_minutes}m` : null,
            progress: currentJob.percentage,
            status: 'running',
            position: currentJob.position
          })
        }

        // Add pending jobs
        response.pending_jobs.forEach(pendingJob => {
          jobs.push({
            id: pendingJob.job_id,
            jobName: pendingJob.job_name,
            projectName: pendingJob.project_name,
            createdBy: 'Admin', // Default, as not provided in API
            segments: {
              completed: 0,
              total: pendingJob.total_segments
            },
            estimatedTime: null,
            progress: 0,
            status: 'pending',
            position: pendingJob.position,
            queueEntryId: pendingJob.queue_entry_id
          })
        })

        setQueueJobs(jobs)
      }
    } catch (error) {
      console.error('Error fetching queue status:', error)
      toast.error('Failed to fetch queue status')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchQueueStatus()
    
    // Poll every 5 seconds for updates
    const interval = setInterval(fetchQueueStatus, 5000)
    
    return () => clearInterval(interval)
  }, [])

  const handleRetry = (jobId: number) => {
    console.log('Retry job:', jobId)
    // TODO: Implement retry API call
  }

  const handleCancel = (jobId: number) => {
    const job = queueJobs.find(j => j.id === jobId)
    if (job) {
      setJobToCancel(job)
      setCancelModalOpen(true)
    }
  }

  const handleConfirmCancel = async () => {
    if (jobToCancel) {
      try {
        console.log('Canceling job:', jobToCancel.id)
        
        // Call API to cancel job
        await apiRequest('/jobs/ai-processing/queue/cancel/', 'POST', {
          job_id: jobToCancel.id
        })
        
        setQueueJobs(prev => prev.filter(job => job.id !== jobToCancel.id))
        toast.success('Job canceled successfully')
        setCancelModalOpen(false)
        setJobToCancel(null)
        
        // Refresh queue status
        fetchQueueStatus()
      } catch (error) {
        console.error('Error canceling job:', error)
        toast.error('Failed to cancel job')
      }
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = queueJobs.findIndex((item) => item.id === active.id)
      const newIndex = queueJobs.findIndex((item) => item.id === over.id)

      // Optimistically update UI
      setQueueJobs((items) => arrayMove(items, oldIndex, newIndex))

      try {
        // Get the dragged job
        const draggedJob = queueJobs.find(item => item.id === active.id)
        
        if (draggedJob) {
          // Call API to update priority/order
          await apiRequest('/jobs/ai-processing/queue/change-priority/', 'POST', {
            job_id: draggedJob.id,
            order: newIndex + 1 // API expects 1-based position
          })

          console.log('Job reordered successfully:', draggedJob.id, 'to position:', newIndex + 1)
        }
      } catch (error) {
        console.error('Error reordering job:', error)
        toast.error('Failed to reorder job')
        
        // Revert the UI change on error
        setQueueJobs((items) => arrayMove(items, newIndex, oldIndex))
      }
    }
  }

  // Only one job can be running at a time
  const runningJobs = queueJobs.filter(job => job.status === 'running').slice(0, 1)
  const pendingJobs = queueJobs.filter(job => job.status === 'pending')

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <TooltipProvider>
            {/* Running Jobs Container */}
            <Card className="border-2 border-green-400">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg font-semibold text-gray-900">Running</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="p-4 bg-white border border-gray-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <Skeleton className="w-8 h-8 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                          <Skeleton className="h-2 w-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : runningJobs.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No running jobs
                  </div>
                ) : (
                  <div className="space-y-3">
                    {runningJobs.map((job, index) => (
                      <SortableJobRow
                        key={job.id}
                        job={job}
                        index={index}
                        onRetry={handleRetry}
                        onCancel={handleCancel}
                        isRunning={true}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* In Queue Container */}
            <Card className="border-gray-200">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg font-semibold text-gray-900">In Queue</CardTitle>
                  <Badge className="bg-gray-50 text-gray-700 border-gray-200 text-xs px-2 py-0.5 hover:bg-gray-50">
                    {pendingJobs.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="p-4 bg-white border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-4">
                          <Skeleton className="w-5 h-5" />
                          <Skeleton className="w-8 h-8 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-3 w-32" />
                            <Skeleton className="h-2 w-full" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pendingJobs.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No jobs in queue
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={pendingJobs.map((job) => job.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3">
                        {pendingJobs.map((job, index) => (
                          <SortableJobRow
                            key={job.id}
                            job={job}
                            index={index}
                            onRetry={handleRetry}
                            onCancel={handleCancel}
                            isRunning={false}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </CardContent>
            </Card>
          </TooltipProvider>
        </div>
      </main>

      {/* Cancel Confirmation Modal */}
      <ConfirmationModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Job"
        message={`Are you sure you want to cancel "${jobToCancel?.jobName}"? This action cannot be undone.`}
        confirmText="Cancel Job"
        variant="danger"
      />
    </div>
  )
}
