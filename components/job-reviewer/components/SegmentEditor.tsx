"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Eye, EyeOff } from 'lucide-react'

interface SegmentEditorProps {
  source: string
  target: string
  editedTarget: string
  editedTargetHtml?: string
  rationale: string
  isEditMode: boolean
  trackChanges: boolean
  onEditedTargetChange: (value: string) => void
  onRationaleChange: (value: string) => void
  onTrackChangesToggle: () => void
  generateWordLevelDiff: (original: string, modified: string) => string
}

export function SegmentEditor({
  source,
  target,
  editedTarget,
  editedTargetHtml,
  rationale,
  isEditMode,
  trackChanges,
  onEditedTargetChange,
  onRationaleChange,
  onTrackChangesToggle,
  generateWordLevelDiff
}: SegmentEditorProps) {
  return (
    <div className="space-y-3">
      {/* Source and Target */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="flex flex-col">
          <CardHeader className="pb-3 flex-shrink-0">
            <CardTitle className="text-lg">Source</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
              {source}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="pb-3 flex-shrink-0">
            <CardTitle className="text-lg">Target</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
              {target}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edited Target and Rationale */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col">
          <CardHeader className="pb-3 flex-shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Edited Target</CardTitle>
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
                  __html: trackChanges && editedTargetHtml 
                    ? editedTargetHtml 
                    : generateWordLevelDiff(target, editedTarget) 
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
                value={rationale}
                onChange={(e) => onRationaleChange(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent overflow-y-auto"
                placeholder="Edit the rationale..."
              />
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto text-blue-800">
                {rationale}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
