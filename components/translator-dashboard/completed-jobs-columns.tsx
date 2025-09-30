"use client"

import { ColumnDef } from '@tanstack/react-table'

export type CompletedJobRow = {
  id: number
  project_name: string
  job_name: string
  source_language: string
  target_language: string
  job_stage?: string
  stage?: string
  total_segments: number
  completed_tasks: number
  pending_tasks: number
  status: string
}

export const completedJobColumns: ColumnDef<CompletedJobRow, any>[] = [
  {
    accessorKey: 'project_name',
    header: 'Project',
  },
  {
    accessorKey: 'job_name',
    header: 'Job Name',
  },
  {
    id: 'stage',
    header: 'Stage',
    cell: ({ row }) => {
      const stage = row.original.stage || row.original.job_stage || ''
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs tracking-wide border bg-gray-50 text-gray-700 border-gray-200" style={{ letterSpacing: '0.2px' }}>
          {stage || '—'}
        </span>
      )
    }
  },
  {
    id: 'languages',
    header: 'Languages',
    cell: ({ row }) => {
      const src = row.original.source_language
      const trg = row.original.target_language
      return (
        <span className="chip bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 px-2 py-1 rounded-full text-xs font-medium border border-purple-200">
          {String(src).toUpperCase()} 
          <span className="text-gray-400 mx-1">→</span>
          {String(trg).toUpperCase()}
        </span>
      )
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    enableColumnFilter: false,
    cell: ({ row }) => {
      const status = (row.original.status || '').toLowerCase().replace('-', '_')
      const classes = status.includes('completed')
        ? 'bg-[rgba(5,150,105,0.12)] text-[#065f46] border-[rgba(5,150,105,0.35)]'
        : status.includes('in_progress')
          ? 'bg-[rgba(59,130,246,0.12)] text-[#1e3a8a] border-[rgba(59,130,246,0.35)]'
          : 'bg-gray-100 text-gray-700 border-gray-300'
      return (
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs tracking-wide border ${classes}`} style={{ letterSpacing: '0.2px' }}>
          {row.original.status}
        </span>
      )
    }
  }
]


