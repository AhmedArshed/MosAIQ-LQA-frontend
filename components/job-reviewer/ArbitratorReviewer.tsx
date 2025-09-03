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
import { ErrorsSection } from './components/ErrorsSection'
import { ActionButtons } from './components/ActionButtons'
import { ArbitratorCommentSection } from './components/ArbitratorCommentSection'
import { ContextDialog, TbMatchesDialog } from './components/Dialogs'

// Import types and utilities
import { JobReviewerProps, Segment, ContextData } from './types'
import { MOCK_SEGMENT_DATA, MOCK_CORPUS_DATA, MOCK_TB_MATCHES } from './constants'
import { filterContextData, getKeyboardShortcuts } from './utils'

export function ArbitratorReviewer({ jobId, jobName, fileName }: JobReviewerProps) {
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
      setErrors([...currentSegment.errors])
      setTrackChanges(true)
    }
  }, [currentSegmentIndex, currentSegment])

  // Event handlers
  const handleAccept = () => {
    console.log('Accepted segment (Translator):', currentSegment?.segmentId)
    toast.success('Translator version accepted!')
    if (currentSegmentIndex < MOCK_SEGMENT_DATA.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleReject = () => {
    console.log('Rejected segment:', currentSegment?.segmentId)
    console.log('Errors:', errors)
    toast.success('Segment rejected successfully!')
    if (currentSegmentIndex < MOCK_SEGMENT_DATA.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleEdit = () => {
    setIsEditMode(true)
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
    }
  }

  const handleSegmentSelect = (segmentId: string) => {
    const segmentIndex = MOCK_SEGMENT_DATA.findIndex(seg => seg.segmentId === segmentId)
    if (segmentIndex !== -1) {
      setCurrentSegmentIndex(segmentIndex)
    }
  }

  const handleAddError = (error: { category: string; severity: string }) => {
    setErrors(prev => [...prev, error])
  }

  const handleRemoveError = (index: number) => {
    setErrors(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpdateError = (index: number, error: { category: string; severity: string }) => {
    setErrors(prev => prev.map((e, i) => (i === index ? error : e)))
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
        onEdit: handleEdit,
        onCancel: handleCancel,
        onSubmit: handleSubmit
      }
    )

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [currentSegmentIndex, isEditMode, hasChanges])

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full">
        <div className="flex flex-col w-full">
          <Header
            jobName={jobName}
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
                    />
                    
                    {/* Arbitrator Comment Section */}
                    <ArbitratorCommentSection 
                      segmentId={currentSegment.segmentId}
                      currentSegment={currentSegment}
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
                onEdit={() => setIsEditMode(true)}
                onCancel={handleCancel}
                onSubmit={handleSubmit}
                isEditMode={isEditMode}
                hasChanges={hasChanges}
                onAcceptReviewer={() => {
                  handleAccept();
                  window.open(`/reviewer2/${jobId}`, '_blank')
                }}
                acceptReviewerLabel="Accept Reviewer"
                acceptFirst={false}
                acceptLabel="Accept Translator"
                editLabel="Edit"
                showBothAccepts={true}
                showReject={false}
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