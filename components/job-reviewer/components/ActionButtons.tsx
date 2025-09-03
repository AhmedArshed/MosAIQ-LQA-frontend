import { Button } from '@/components/ui/button'
import { Check, X, Save, RotateCcw, Pencil } from 'lucide-react'
import { ActionButtonProps } from '../types'

interface ActionButtonsProps extends ActionButtonProps {
  hasComment?: boolean
  acceptLabel?: string
  rejectLabel?: string
  editLabel?: string
  reviewerLabel?: string
  acceptFirst?: boolean
  onAcceptReviewer?: () => void
  acceptReviewerLabel?: string
  showBothAccepts?: boolean
  showReject?: boolean
}

export function ActionButtons({
  onAccept,
  onReject,
  onEdit,
  onCancel,
  onSubmit,
  isEditMode,
  hasChanges,
  onTranslator,
  hasComment = true,
  acceptLabel = 'Accept',
  rejectLabel = 'Reject',
  editLabel = 'Edit',
  reviewerLabel,
  acceptFirst = false,
  onAcceptReviewer,
  acceptReviewerLabel = 'Accept Reviewer',
  showBothAccepts = false,
  showReject = true,
}: ActionButtonsProps) {
  // Generate tooltip message based on state
  const getRejectTooltip = () => {
    if (hasComment) {
      return rejectLabel
    }
    return 'Add a comment and select errors to reject'
  }

  const DefaultButtons = () => (
    <>
      {showReject && (
        <Button
          variant="outline"
          size="lg"
          onClick={onReject}
          disabled={!hasComment}
          className="flex items-center gap-3 px-8 py-4 text-red-700 bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-300 hover:text-red-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          title={getRejectTooltip()}
        >
          <X className="h-5 w-5" />
          {rejectLabel}
        </Button>
      )}

      {onAcceptReviewer ? (
        <>
          {showBothAccepts && (
            <Button
              onClick={onAccept}
              className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
              size="lg"
              title={acceptLabel}
            >
              <Check className="h-5 w-5" />
              {acceptLabel}
            </Button>
          )}
          <Button
            onClick={onAcceptReviewer}
            className="flex items-center gap-3 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 hover:border-purple-300 hover:text-purple-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
            size="lg"
            title={acceptReviewerLabel}
          >
            <Check className="h-5 w-5" />
            {acceptReviewerLabel}
          </Button>
        </>
      ) : (
        <Button
          onClick={onAccept}
          className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
          size="lg"
          title={acceptLabel}
        >
          <Check className="h-5 w-5" />
          {acceptLabel}
        </Button>
      )}

      {onEdit && (
        <Button
          variant="outline"
          size="lg"
          onClick={onEdit}
          className="flex items-center gap-3 px-8 py-4 text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
          title={editLabel}
        >
          <Pencil className="h-5 w-5" />
          {editLabel}
        </Button>
      )}
    </>
  )

  const AcceptFirstButtons = () => (
    <>
      <Button
        onClick={onAccept}
        className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
        size="lg"
        title={acceptLabel}
      >
        <Check className="h-5 w-5" />
        {acceptLabel}
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={onReject}
        disabled={!hasComment}
        className="flex items-center gap-3 px-8 py-4 text-red-700 bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-300 hover:text-red-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        title={getRejectTooltip()}
      >
        <X className="h-5 w-5" />
        {rejectLabel}
      </Button>
      {onEdit && (
        <Button
          variant="outline"
          size="lg"
          onClick={onEdit}
          className="flex items-center gap-3 px-8 py-4 text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
          title={editLabel}
        >
          <Pencil className="h-5 w-5" />
          {editLabel}
        </Button>
      )}
    </>
  )

  return (
    <div className="flex items-center gap-3 justify-center border-t pt-3">
      {isEditMode ? (
        <>
          <Button
            variant="outline"
            size="lg"
            onClick={onCancel}
            className="flex items-center gap-3 px-8 py-4 text-gray-700 bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
            title="Cancel"
          >
            <RotateCcw className="h-5 w-5" />
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={!hasChanges}
            className="flex items-center gap-3 bg-[#35b083] text-white hover:bg-[#2d9970] px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            size="lg"
            title="Submit"
          >
            <Save className="h-5 w-5" />
            Submit
          </Button>
        </>
      ) : (
        <>
          {acceptFirst ? <AcceptFirstButtons /> : <DefaultButtons />}
        </>
      )}
    </div>
  )
} 