import { ColumnDef } from '@tanstack/react-table'
import { Folder, Building2, Clock } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { formatTimestamp } from '@/lib/utils'
import { ActionButtons } from './action-buttons'

export type Project = {
  id: number
  project_name: string
  client?: {
    id: number
    name: string
    user_info?: {
      display_name: string
    }
    display_name?: string
  }
  created_at: string
  source_languages: Array<{
    id: number
    name: string
    code: string
  }>
  target_languages?: Array<{
    id: number
    name: string
    code: string
  }>
  status: string
}

export const columns: ColumnDef<Project>[] = [
  {
    accessorKey: 'project_name',
    header: 'Project Name',
    cell: ({ row }) => {
      const project = row.original
      return (
        <div className="flex items-center gap-2">
          <Folder className="w-3 h-3 text-[#35b083] flex-shrink-0" />
          <Link
            href={`/projects/${project.id}`}
            className="text-[#35b083] text-sm hover:underline text-left"
          >
            {project.project_name}
          </Link>
        </div>
      )
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'client.name',
    header: 'Client',
    cell: ({ row }) => {
      const project = row.original
      
      // Temporary debugging to see actual data structure
      if (project.id === 1) { // Only log for first project to avoid spam
        console.log('Project data structure:', {
          id: project.id,
          name: project.project_name,
          client: project.client,
          clientKeys: project.client ? Object.keys(project.client) : 'no client',
          fullProject: project
        })
      }
      
      // Enhanced fallback logic for client name
      const clientName = 
        project.client?.user_info?.display_name || 
        project.client?.display_name || 
        project.client?.name || 
        (project as any)?.client_name ||
        'Unknown Client'
      
      return (
        <div className="flex items-center gap-2">
          <Building2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
          <span className="text-[#35b083] text-sm">
            {clientName}
          </span>
        </div>
      )
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true
      const project = row.original
      const clientName = 
        project.client?.user_info?.display_name || 
        project.client?.display_name || 
        project.client?.name || 
        (project as any)?.client_name ||
        'Unknown Client'
      return clientName.toLowerCase().includes(filterValue.toLowerCase())
    },
  },
  {
    accessorKey: 'created_at',
    header: 'Created On',
    cell: ({ row }) => {
      const project = row.original
      return (
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
          <span className="text-gray-600 text-sm">
            {formatTimestamp(project.created_at)}
          </span>
        </div>
      )
    },
    filterFn: (row, columnId, filterValue: [Date, Date]) => {
      if (!filterValue || !filterValue[0] || !filterValue[1]) return true
      const date = new Date(row.getValue(columnId))
      return date >= filterValue[0] && date <= filterValue[1]
    },
  },
  {
    accessorKey: 'source_languages',
    header: 'Languages',
    cell: ({ row }) => {
      const project = row.original
      const src = project.source_languages?.[0]?.code
      const tgts = project.target_languages || []
      if (!src) {
        return <span className="text-gray-500 text-sm">No languages</span>
      }
      return (
        <div className="flex items-center gap-1">
          <span className="chip bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 px-2 py-1 rounded-full text-xs font-medium border border-purple-200">
            {String(src).toUpperCase()} <span className="text-gray-400 mx-1">→</span> {tgts.length > 0 ? tgts.map(t => String(t.code).toUpperCase()).join(', ') : 'N/A'}
          </span>
        </div>
      )
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true
      const languages = row.getValue(columnId) as Array<{ code: string }>
      return languages.some(lang => 
        lang.code.toLowerCase().includes(filterValue.toLowerCase())
      )
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const project = row.original
      return (
        <ActionButtons
          onEdit={() => {
            // This will be handled by the parent component
            console.log('Edit project:', project.id)
          }}
          onDelete={() => {
            // This will be handled by the parent component
            console.log('Delete project:', project.id)
          }}
        />
      )
    },
  },
]