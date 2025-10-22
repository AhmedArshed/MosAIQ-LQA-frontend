"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface UndoConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  stageName: string
  isLoading?: boolean
}

export function UndoConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  stageName,
  isLoading = false
}: UndoConfirmationModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-gray-900">
            Undo Stage Submission
          </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to undo the submission for <strong>{stageName}</strong>? 
            This will revert the stage back to its previous state.
          </p>
        </div>
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="px-4"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="px-4 bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Undoing...</span>
              </div>
            ) : (
              'Undo'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
