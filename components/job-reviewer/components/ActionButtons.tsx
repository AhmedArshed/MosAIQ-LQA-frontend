"use client"

import React from 'react'
import { Button } from '@/components/ui/button'
import { Pencil, Save, RotateCcw } from 'lucide-react'
import { AcceptButton } from './AcceptButton'
import { RejectButton } from './RejectButton'
import { AiResult } from '@/services/jobService'

interface ActionButtonsProps {
  isEditMode: boolean
  hasChanges: boolean
  jobId: string
  currentResult: AiResult | undefined
  isAccepted?: boolean
  isRejected?: boolean
  onAccept: () => void
  onReject: () => void
  onEdit: () => void
  onSubmit: () => void
  onCancel: () => void
}

export function ActionButtons({
  isEditMode,
  hasChanges,
  jobId,
  currentResult,
  isAccepted = false,
  isRejected = false,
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
      <RejectButton
        jobId={jobId}
        result={currentResult}
        isRejected={isRejected}
        isAccepted={isAccepted}
        onRejected={onReject}
      />
      <Button
        variant="outline"
        size="lg"
        onClick={onEdit}
        disabled={isAccepted || isRejected}
        className={`flex items-center gap-3 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md ${
          isAccepted || isRejected
            ? 'text-gray-400 bg-gray-50 border-gray-200 cursor-not-allowed opacity-50' 
            : 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800'
        }`}
        title={isAccepted ? "Cannot edit accepted segment" : isRejected ? "Cannot edit rejected segment" : "Edit (E)"}
      >
        <Pencil className="h-5 w-5" />
        Edit
      </Button>
      <AcceptButton
        jobId={jobId}
        result={currentResult}
        isAccepted={isAccepted}
        isRejected={isRejected}
        onAccepted={onAccept}
      />
    </div>
  )
}