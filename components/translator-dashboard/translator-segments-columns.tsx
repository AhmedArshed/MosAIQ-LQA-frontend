"use client"

import { ColumnDef } from '@tanstack/react-table'
import { TextFilter, ActionFilter, SegmentStatusFilter } from '@/components/projects/enhanced-table/filters'
import { TranslatorResult } from '@/services/jobService'

export const translatorSegmentColumns: ColumnDef<TranslatorResult, any>[] = [
  {
    accessorKey: 'segment_order',
    header: 'Segment Id',
    enableColumnFilter: true,
    cell: ({ row }) => <span className="text-sm text-gray-700">{row.original.segment_order}</span>
  },
  {
    accessorKey: 'source_text',
    header: 'Source',
    enableColumnFilter: true,
    cell: ({ row }) => {
      const text = row.original.source_text || ''
      const words = text.split(' ')
      const preview = words.slice(0, 12).join(' ') + (words.length > 12 ? '…' : '')
      return (
        <div className="text-sm text-gray-900" title={text}>{preview}</div>
      )
    }
  },
  {
    accessorKey: 'action',
    header: 'Action',
    enableColumnFilter: true,
    cell: ({ row }) => {
      const action = (row.original.action || '').toLowerCase()
      const classes = action === 'accept'
        ? 'bg-[rgba(5,150,105,0.12)] text-[#065f46] border-[rgba(5,150,105,0.35)]'
        : action === 'reject'
          ? 'bg-[rgba(239,68,68,0.12)] text-[#7f1d1d] border-[rgba(239,68,68,0.35)]'
          : action === 'edit'
            ? 'bg-[rgba(59,130,246,0.12)] text-[#1e3a8a] border-[rgba(59,130,246,0.35)]'
            : 'bg-[rgba(209,213,219,0.25)] text-[#374151] border-[rgba(209,213,219,0.6)]'
      return (
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs tracking-wide border ${classes}`} style={{ letterSpacing: '0.2px' }}>
          {row.original.action || '—'}
        </span>
      )
    }
  },
  {
    accessorKey: 'segment_status',
    header: 'Status',
    enableColumnFilter: true,
    cell: ({ row }) => {
      const status = (row.original.segment_status || '').toLowerCase()
      const classes = status === 'completed'
        ? 'bg-[rgba(5,150,105,0.12)] text-[#065f46] border-[rgba(5,150,105,0.35)]'
        : 'bg-[rgba(247,206,70,0.15)] text-[#8a6b11] border-[rgba(247,206,70,0.45)]'
      return (
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs tracking-wide border ${classes}`} style={{ letterSpacing: '0.2px' }}>
          {row.original.segment_status || 'pending'}
        </span>
      )
    }
  }
]


