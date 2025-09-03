"use client"

import { useState, useEffect } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

// Import components
import { Header } from './components/Header'
import { DrawerToggle } from './components/DrawerToggle'
import { FullContextDrawer } from './components/FullContextDrawer'
import { TbMatchesDrawer } from './components/TbMatchesDrawer'
import { SegmentContent } from './components/SegmentContent'
import { EditSection } from './components/EditSection'
import { SimpleCommentBox } from './components/SimpleCommentBox'
import { ErrorsSection } from './components/ErrorsSection'
import { ActionButtons } from './components/ActionButtons'
import { ContextDialog, TbMatchesDialog } from './components/Dialogs'

// Import types and utilities
import { JobReviewerProps, Segment, ContextData } from './types'
import { MOCK_SEGMENT_DATA, MOCK_CORPUS_DATA, MOCK_TB_MATCHES } from './constants'
import { filterContextData, getKeyboardShortcuts } from './utils'

export function TranslatorReviewer({ jobId, jobName, fileName }: JobReviewerProps) {
  const router = useRouter()
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0)
  const [isEditMode, setIsEditMode] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [showContextDialog, setShowContextDialog] = useState(false)
  const [showTbMatchesDialog, setShowTbMatchesDialog] = useState(false)
  const [showContextDrawer, setShowContextDrawer] = useState(false)
  const [showTbMatchesDrawer, setShowTbMatchesDrawer] = useState(false)
  const [trackChanges, setTrackChanges] = useState(true)
  const [editedTarget, setEditedTarget] = useState("")
  const [editedRationale, setEditedRationale] = useState("")
  const [comment, setComment] = useState("")
  const [errors, setErrors] = useState<Array<{ category: string; severity: string }>>([])
  const [sourceFilter, setSourceFilter] = useState("")
  const [targetFilter, setTargetFilter] = useState("")

  const currentSegment = MOCK_SEGMENT_DATA[currentSegmentIndex]

  // Filter context data based on search terms
  const filteredContextData: ContextData[] = filterContextData(MOCK_CORPUS_DATA, sourceFilter, targetFilter).map(row => ({
    id: row[0],
    source: row[1],
    target: row[2]
  }))

  useEffect(() => {
    if (currentSegment) {
      setEditedTarget(currentSegment.editedTarget)
      setEditedRationale(currentSegment.rationale)
      setComment("")
      setErrors([...currentSegment.errors])
      setTrackChanges(true)
    }
  }, [currentSegmentIndex, currentSegment])

  // Event handlers
  const handleAccept = () => {
    console.log('Accepted segment:', currentSegment?.segmentId)
    console.log('Comment:', comment)
    
    toast.success('Segment accepted successfully!', {
      description: comment ? `Comment: ${comment}` : 'No comment provided'
    })
    
    if (currentSegmentIndex < MOCK_SEGMENT_DATA.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleReject = () => {
    if (!comment.trim()) {
      toast.error('Comment field is required', {
        description: 'Please add a comment in the comment field before rejecting the segment.'
      })
      return
    }
    
    console.log('Rejected segment:', currentSegment?.segmentId)
    console.log('Comment:', comment)
    
    toast.success('Segment rejected successfully!', {
      description: `Comment: ${comment}`
    })
    
    if (currentSegmentIndex < MOCK_SEGMENT_DATA.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleSubmit = () => {
    console.log('Submitted changes for segment:', currentSegment?.segmentId)
    setIsEditMode(false)
    setHasChanges(false)
  }

  const handleCancel = () => {
    setIsEditMode(false)
    setHasChanges(false)
    if (currentSegment) {
      setEditedTarget(currentSegment.editedTarget)
      setEditedRationale(currentSegment.rationale)
      setErrors([...currentSegment.errors])
      setComment("")
    }
  }

  const handleAddError = () => {
    if (errors.length < 3) {
      setErrors([...errors, { category: "Accuracy - Mistranslation", severity: "Minor" }])
      setHasChanges(true)
    }
  }

  const handleRemoveError = (index: number) => {
    setErrors(errors.filter((_, i) => i !== index))
    setHasChanges(true)
  }

  const handleUpdateError = (index: number, field: 'category' | 'severity', value: string) => {
    const newErrors = [...errors]
    newErrors[index] = { ...newErrors[index], [field]: value }
    setErrors(newErrors)
    setHasChanges(true)
  }

  const handleSegmentSelect = (segmentId: string) => {
    const segmentIndex = MOCK_SEGMENT_DATA.findIndex(seg => seg.segmentId === segmentId)
    if (segmentIndex !== -1) {
      setCurrentSegmentIndex(segmentIndex)
    }
  }

  const handleCommentChange = (value: string) => {
    setComment(value)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = getKeyboardShortcuts(
      currentSegmentIndex,
      MOCK_SEGMENT_DATA.length,
      isEditMode,
      hasChanges,
      {
        onPrevious: () => setCurrentSegmentIndex(prev => Math.max(0, prev - 1)),
        onNext: () => setCurrentSegmentIndex(prev => Math.min(MOCK_SEGMENT_DATA.length - 1, prev + 1)),
        onAccept: handleAccept,
        onReject: handleReject,
        onEdit: () => {}, // No edit functionality for translator
        onCancel: handleCancel,
        onSubmit: handleSubmit
      }
    )

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [currentSegmentIndex, isEditMode, hasChanges])

  return (
    <TooltipProvider>
      <div className="h-screen w-screen bg-gray-50 flex overflow-hidden">
        {/* Side Drawers */}
        <FullContextDrawer
          isOpen={showContextDrawer}
          onClose={() => setShowContextDrawer(false)}
          filteredData={filteredContextData}
          sourceFilter={sourceFilter}
          targetFilter={targetFilter}
          onSourceFilterChange={setSourceFilter}
          onTargetFilterChange={setTargetFilter}
          onSegmentSelect={handleSegmentSelect}
          currentSegmentId={currentSegment.segmentId}
        />

        <TbMatchesDrawer
          isOpen={showTbMatchesDrawer}
          onClose={() => setShowTbMatchesDrawer(false)}
          tbMatches={MOCK_TB_MATCHES}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col transition-all duration-300 ease-in-out">
          <Header
            fileName={fileName}
            currentSegment={currentSegment}
            currentSegmentIndex={currentSegmentIndex}
            totalSegments={MOCK_SEGMENT_DATA.length}
            onPrevious={() => setCurrentSegmentIndex(prev => Math.max(0, prev - 1))}
            onNext={() => setCurrentSegmentIndex(prev => Math.min(MOCK_SEGMENT_DATA.length - 1, prev + 1))}
            onClose={() => window.close()}
          />

          <div className="flex-1 p-2 overflow-hidden">
            <div className="max-w-full mx-auto h-full flex flex-col space-y-3 px-2">
              <DrawerToggle
                showContextDrawer={showContextDrawer}
                showTbMatchesDrawer={showTbMatchesDrawer}
                onToggleContext={() => setShowContextDrawer(!showContextDrawer)}
                onToggleTbMatches={() => setShowTbMatchesDrawer(!showTbMatchesDrawer)}
              />

              <div className="flex-1 overflow-y-auto space-y-3">
                <div className="grid grid-cols-4 gap-3">
                  {/* Left Column - Source, Target, Edit Section */}
                  <div className="col-span-3 space-y-3">
                    <SegmentContent currentSegment={currentSegment} />
                    <EditSection
                      currentSegment={currentSegment}
                      editedTarget={editedTarget}
                      editedRationale={editedRationale}
                      trackChanges={trackChanges}
                      isEditMode={isEditMode}
                      onEditedTargetChange={(value) => {
                        setEditedTarget(value)
                        setHasChanges(true)
                      }}
                      onEditedRationaleChange={(value) => {
                        setEditedRationale(value)
                        setHasChanges(true)
                      }}
                      onTrackChangesToggle={() => setTrackChanges(!trackChanges)}
                      showTrackChanges={false} // Hide track changes for translator
                    />
                    
                    {/* Simple Comment Box underneath all 4 boxes */}
                    <SimpleCommentBox
                      comment={comment}
                      onCommentChange={handleCommentChange}
                    />
                  </div>

                  {/* Right Column - Errors Section */}
                  <div className="col-span-1">
                    <ErrorsSection
                      errors={errors}
                      isEditMode={isEditMode}
                      onAddError={handleAddError}
                      onRemoveError={handleRemoveError}
                      onUpdateError={handleUpdateError}
                    />
                  </div>
                </div>
              </div>

              <ActionButtons
                onAccept={handleAccept}
                onReject={handleReject}
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                isEditMode={isEditMode}
                hasChanges={hasChanges}
                hasComment={true} // Always allow actions, validation handled in handlers
              />
            </div>
          </div>
        </div>

        {/* Dialogs */}
        <ContextDialog
          isOpen={showContextDialog}
          onClose={() => setShowContextDialog(false)}
          contextData={filteredContextData}
          currentSegmentId={currentSegment.segmentId}
        />

        <TbMatchesDialog
          isOpen={showTbMatchesDialog}
          onClose={() => setShowTbMatchesDialog(false)}
          tbMatches={currentSegment.tb_matches}
        />
      </div>
    </TooltipProvider>
  )
} 