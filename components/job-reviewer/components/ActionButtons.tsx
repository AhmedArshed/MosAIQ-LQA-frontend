"use client"

import React from 'react'
import { Button } from '@/components/ui/button'
import { Check, X, Pencil, Save, RotateCcw } from 'lucide-react'

interface ActionButtonsProps {
  isEditMode: boolean
  hasChanges: boolean
  onAccept: () => void
  onReject: () => void
  onEdit: () => void
  onSubmit: () => void
  onCancel: () => void
}

export function ActionButtons({
  isEditMode,
  hasChanges,
  onAccept,
  onReject,
  onEdit,
  onSubmit,
  onCancel
}: ActionButtonsProps) {
  if (isEditMode) {
    return (
      <div className="flex items-center justify-center gap-4 py-4 flex-shrink-0">
        <Button
          variant="outline"
          size="lg"
          onClick={onCancel}
          className="flex items-center gap-3 px-8 py-4 text-gray-700 bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
        >
          <RotateCcw className="h-5 w-5" />
          Cancel
        </Button>
        <Button
          onClick={onSubmit}
          disabled={!hasChanges}
          className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          size="lg"
        >
          <Save className="h-5 w-5" />
          Submit Changes
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center gap-4 py-4 flex-shrink-0">
      <Button
        variant="outline"
        size="lg"
        onClick={onReject}
        className="flex items-center gap-3 px-8 py-4 text-red-700 bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-300 hover:text-red-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
        title="Reject (R)"
      >
        <X className="h-5 w-5" />
        Reject
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={onEdit}
        className="flex items-center gap-3 px-8 py-4 text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
        title="Edit (E)"
      >
        <Pencil className="h-5 w-5" />
        Edit
      </Button>
      <Button
        onClick={onAccept}
        className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
        size="lg"
        title="Accept (A)"
      >
        <Check className="h-5 w-5" />
        Accept
      </Button>
    </div>
  )
}