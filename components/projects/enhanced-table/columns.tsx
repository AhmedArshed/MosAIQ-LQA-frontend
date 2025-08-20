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
  }
  created_at: string
  source_languages: Array<{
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
      return (
        <div className="flex items-center gap-2">
          <Building2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
          <span className="text-[#35b083] text-sm">
            {project.client?.name}
          </span>
        </div>
      )
    },
    filterFn: 'includesString',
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
      return (
        <div className="flex items-center gap-1">
          <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground h-4 px-1 text-xs bg-gray-100 border-gray-300">
            {project.source_languages[0].code}
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-arrow-right h-2 w-2 text-gray-400"
          >
            <path d="M5 12h14"></path>
            <path d="m12 5 7 7-7 7"></path>
          </svg>
          {project.source_languages.map((lang, langIndex) => (
            <Badge
              key={langIndex}
              variant="secondary"
              className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-secondary/80 h-4 px-1 text-xs bg-[#00A875]/10 text-[#00A875] border-[#00A875]/20"
            >
              {lang.code}
            </Badge>
          ))}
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
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as string
      const isActive = status.toLowerCase() === 'active'
      
      return (
        <Badge
          variant={isActive ? "default" : "secondary"}
          className={`px-2.5 py-0.5 text-xs font-medium ${
            isActive
              ? 'bg-[#00A875] text-white border-[#00A875] hover:bg-[#00A875]/90'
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