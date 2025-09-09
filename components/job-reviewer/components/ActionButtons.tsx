"use client"

import React from 'react'
import { Button } from '@/components/ui/button'
import { Save, RotateCcw } from 'lucide-react'
import { AcceptButton } from './AcceptButton'
import { RejectButton } from './RejectButton'
import { EditButton } from './EditButton'
import { AiResult } from '@/services/jobService'

interface ActionButtonsProps {
  isEditMode: boolean
  hasChanges: boolean
  isSaving?: boolean
  jobId: string
  currentResult: AiResult | undefined
  isAccepted?: boolean
  isRejected?: boolean
  isEdited?: boolean
  onAccept: () => void
  onReject: () => void
  onEdit: () => void
  onSubmit: () => void
  onCancel: () => void
}

export function ActionButtons({
  isEditMode,
  hasChanges,
  isSaving = false,
  jobId,
  currentResult,
  isAccepted = false,
  isRejected = false,
  isEdited = false,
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
          disabled={!hasChanges || isSaving}
          className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          size="lg"
        >
          {isSaving ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-700"></div>
              Saving...
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              Save Changes
            </>
          )}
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
        isEdited={isEdited}
        onRejected={onReject}
      />
      <EditButton
        isEdited={isEdited}
        isAccepted={isAccepted}
        isRejected={isRejected}
        onEdit={onEdit}
      />
      <AcceptButton
        jobId={jobId}
        result={currentResult}
        isAccepted={isAccepted}
        isRejected={isRejected}
        isEdited={isEdited}
        onAccepted={onAccept}
      />
    </div>
  )
}