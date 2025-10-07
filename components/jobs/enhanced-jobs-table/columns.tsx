import { ColumnDef } from '@tanstack/react-table'
import { FileText, Globe, Clock, MoreHorizontal } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { ProgressBar } from '@/components/progress-bar'
import { StagePipeline } from '@/components/stage-pipeline'
import { ActionButtons } from './action-buttons'
import { Avatar } from '@/components/ui/avatar'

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

export type Job = {
  id: string
  name: string
  language: string
  stages: StageData[]
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
  progress: number
  created_at?: string
  created_by?: string
}

export const jobColumns: ColumnDef<Job>[] = [
  {
    accessorKey: 'name',
    header: 'Job Name',
    cell: ({ row }) => {
      const job = row.original
      return (
        <Link
          href={`/jobs/${job.id}`}
          className="text-[#35b083] text-sm hover:underline text-left"
        >
          {job.name}
        </Link>
      )
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'created_by',
    header: 'Created By',
    cell: ({ row }) => {
      const job = row.original
      const createdBy = job.created_by || 'N/A'
      
      if (createdBy === 'N/A') {
        return (
          <span className="text-gray-500 text-sm">
            {createdBy}
          </span>
        )
      }
      
      return (
        <div className="flex items-center gap-2">
          <Avatar name={createdBy} className="w-5 h-5 text-[11px]" />
          <span className="text-gray-900 text-sm">
            {createdBy}
          </span>
        </div>
      )
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'language',
    header: 'Language',
    cell: ({ row }) => {
      const job = row.original
      return (
        <span className="text-gray-600 text-sm">{job.language}</span>
      )
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'stages',
    header: 'Stages',
    cell: ({ row }) => {
      const job = row.original
      return (
        <div className="flex items-center">
          <StagePipeline stages={job.stages} onStageClick={() => {}} />
        </div>
      )
    },
  },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ row }) => {
      const job = row.original
      return (
        <div className="flex items-center gap-2">
          <ProgressBar progress={job.progress} className="w-20 h-2" />
          <span className="text-xs text-gray-500">{job.progress}%</span>
        </div>
      )
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true
      const progress = row.getValue(columnId) as number
      return progress >= filterValue
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as string
      const isCompleted = status.toLowerCase() === 'completed'
      const isInProgress = status.toLowerCase() === 'in-progress'
      
      return (
        <Badge
          variant={isCompleted ? "default" : "secondary"}
          className={`px-2.5 py-0.5 text-xs font-medium ${
            isCompleted
              ? 'bg-[#35b083] text-white border-[#35b083] hover:bg-[#35b083]/90'
              : isInProgress
              ? 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200'
              : 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-200'
          }`}
        >
          {status}
        </Badge>
      )
    },
    filterFn: 'equals',
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const job = row.original
      
      // Function to determine current stage and open it in separate window
      const handleViewCurrentStage = () => {
        // Find the current stage (in-progress or first pending stage)
        const currentStage = job.stages.find(stage => stage.status === 'in-progress') || 
                           job.stages.find(stage => stage.status === 'pending')
        
        if (currentStage) {
          const stageName = currentStage.name.toLowerCase().replace(/\s+/g, '-')
          
          // Map stage names to their corresponding routes (same as stage dropdown)
          const stageRoutes: { [key: string]: string } = {
            'ai-processing': `/review/${job.id}`,
            'reviewer-1': `/review/${job.id}`,
            'translator': `/translator/${job.id}`,
            'reviewer-2': `/reviewer2/${job.id}`,
            'arbitrator': `/arbitrator/${job.id}`
          }
          
          const route = stageRoutes[stageName] || `/review/${job.id}`
          // Open in separate window like other stages
          window.open(route, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
        } else {
          // If no current stage found, default to review
          window.open(`/review/${job.id}`, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
        }
      }
      
      return (
        <ActionButtons
          onDelete={() => {
            console.log('Delete job:', job.id)
          }}
          onReview={() => {
            window.location.href = `/jobs/${job.id}/review`
          }}
          onTranslator={() => {
            window.location.href = `/jobs/${job.id}/translator`
          }}
          onReviewer2={() => {
            window.location.href = `/jobs/${job.id}/reviewer2`
          }}
          onArbitrator={() => {
            window.location.href = `/arbitrator/${job.id}`
          }}
          onViewCurrentStage={handleViewCurrentStage}
        />
      )
    },
  },
] 