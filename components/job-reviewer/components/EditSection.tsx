import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Eye, EyeOff } from 'lucide-react'
import { generateWordLevelDiff } from '../utils'
import { Segment } from '../types'
import { TranslatorResult } from '@/services/jobService'

interface EditSectionProps {
  currentSegment: Segment | TranslatorResult
  editedTarget: string
  editedRationale: string
  trackChanges: boolean
  isEditMode: boolean
  onEditedTargetChange: (value: string) => void
  onEditedRationaleChange: (value: string) => void
  onTrackChangesToggle: () => void
  showTrackChanges?: boolean
}

export function EditSection({
  currentSegment,
  editedTarget,
  editedRationale,
  trackChanges,
  isEditMode,
  onEditedTargetChange,
  onEditedRationaleChange,
  onTrackChangesToggle,
  showTrackChanges = true
}: EditSectionProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Card className="flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Edited Target</CardTitle>
            {showTrackChanges && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Track Changes</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onTrackChangesToggle}
                  className="h-6 w-6 p-0"
                >
                  {trackChanges ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          {isEditMode ? (
            <textarea
              value={editedTarget}
              onChange={(e) => onEditedTargetChange(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent overflow-y-auto"
              placeholder="Edit the target text..."
            />
          ) : (
            <div 
              className="bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto"
              dangerouslySetInnerHTML={{ 
                __html: generateWordLevelDiff(
                  'target' in currentSegment 
                    ? currentSegment.target || "" 
                    : currentSegment.first_review_target_text || "", 
                  editedTarget, 
                  trackChanges
                ) 
              }}
            />
          )}
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <CardTitle className="text-lg">Rationale</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          {isEditMode ? (
            <textarea
              value={editedRationale}
              onChange={(e) => onEditedRationaleChange(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent overflow-y-auto"
              placeholder="Edit the rationale..."
            />
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto text-blue-800">
              {editedRationale}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
} 