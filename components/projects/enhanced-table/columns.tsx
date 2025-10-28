import { ColumnDef } from '@tanstack/react-table'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { formatTimestamp } from '@/lib/utils'
import { ActionButtons } from './action-buttons'

const getCreatedByInitials = (name: string) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${(parts[0][0] || '').toUpperCase()}${(parts[1][0] || '').toUpperCase()}`
}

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
  created_by?: string
}

export const columns: ColumnDef<Project>[] = [
  {
    accessorKey: 'project_name',
    header: 'Project Name',
    id: 'search', // Maps to backend 'search' parameter
    cell: ({ row }) => {
      const project = row.original
      return (
        <Link
          href={`/projects/${project.id}`}
          className="text-[#35b083] text-sm hover:underline text-left"
        >
          {project.project_name}
        </Link>
      )
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'created_by',
    header: 'Created By',
    id: 'created_by', // Maps to backend 'created_by' parameter
    cell: ({ row }) => {
      const project = row.original
      const createdBy = project.created_by || (project as any).createdBy || (project as any).user?.display_name || (project as any).user?.full_name || 'N/A'
      
      if (createdBy === 'N/A') {
        return (
          <span className="text-gray-500 text-sm">
            {createdBy}
          </span>
        )
      }
      
      const initials = getCreatedByInitials(createdBy)
      return (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-[10px] font-medium">
            {initials}
          </div>
          <span className="text-gray-900 text-sm">
            {createdBy}
          </span>
        </div>
      )
    },
    filterFn: 'includesString',
  },
  {
    accessorKey: 'client.name',
    header: 'Client',
    id: 'client_name', // Maps to backend 'client_name' parameter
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
      
      
      const clientName = 
        project.client?.user_info?.display_name || 
        project.client?.display_name || 
        project.client?.name || 
        (project as any)?.client_name ||
        'Unknown Client'

      return (
        <Link
          href={`/clients/${project.client || 'unknown'}`}
          className="text-[#35b083] text-sm hover:underline cursor-pointer"
        >
          {clientName}
        </Link>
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
    id: 'created_at_from', // Maps to backend date range parameters
    cell: ({ row }) => {
      const project = row.original
      return (
        <span className="text-gray-600 text-sm">
          {formatTimestamp(project.created_at)}
        </span>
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
    id: 'languages', // Maps to backend 'languages' parameter
    cell: ({ row }) => {
      const project = row.original
      const src = project.source_languages?.[0]?.code
      const tgts = project.target_languages || []
      if (!src) {
        return <span className="text-gray-500 text-sm">No languages</span>
      }
      return (
        <div className="flex items-center gap-1">
          <span className="chip bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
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