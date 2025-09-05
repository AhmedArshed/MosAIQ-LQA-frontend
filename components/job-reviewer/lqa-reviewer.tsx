"use client"

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { apiRequest } from '@/services/api'
import { getTbMatches, TbMatch, TbMatchesResponse } from '@/services/jobService'

// Import smaller components
import {
  ContextDialog,
  TbMatchesDialog,
  ContextDrawer,
  TbMatchesDrawer,
  SegmentEditor,
  ErrorSection,
  ActionButtons
} from './components'
import { useWordLevelDiff } from './hooks'

interface LQASegment {
  segmentId: string
  source: string
  target: string
  editedTarget: string
  rationale: string
  errors: Array<{
    category: string
    severity: string
  }>
  tb_matches: Array<{
    src: string
    trg: string
    score: number
  }>
}

interface JobReviewerProps {
  jobId: string
  jobName: string
  fileName: string
}

interface FileDataResponse {
  success: boolean
  data: {
    job_info: {
      id: number
      name: string
      status: string
      source_language: string
      target_language: string
      project: string
      created_at: string
      updated_at: string
    }
    file_info: {
      file_name: string
      file_path: string
      file_size: number
      total_rows: number
      total_columns: number
    }
    headers: {
      source_header: string
      target_header: string
      segment_order_header: string
      configured_columns: string[]
    }
    file_data: Array<{
      segment_order: number
      source_text: string
      target_text: string
    }>
    statistics: {
      total_segments: number
      processed_segments: number
      average_source_length: number
      average_target_length: number
    }
    review_stages: {
      [key: string]: {
        status: string
        assigned_to?: string
        due_date?: string
        results_count?: number
        completed_at?: string
      }
    }
  }
}




export function LQAReviewer({ jobId, jobName, fileName }: JobReviewerProps) {
  console.log('=== LQA REVIEWER COMPONENT RENDERED ===')
  console.log('Props received:', { jobId, jobName, fileName })
  
  // Hydration fix: Track if component is mounted on client
  const [isMounted, setIsMounted] = useState(false)
  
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

  // API data states
  const [fileData, setFileData] = useState<FileDataResponse['data'] | null>(null)
  const [segments, setSegments] = useState<LQASegment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // TB matches states
  const [tbMatches, setTbMatches] = useState<TbMatch[]>([])
  const [isLoadingTbMatches, setIsLoadingTbMatches] = useState(false)
  const [tbMatchesError, setTbMatchesError] = useState<string | null>(null)

  const { generateWordLevelDiff } = useWordLevelDiff()
  const currentSegment = segments[currentSegmentIndex]

  // Fetch TB matches for current segment
  const fetchTbMatches = async (segmentId: string) => {
    if (!segmentId || !jobId) return
    
    console.log('=== FETCHING TB MATCHES ===')
    console.log('Job ID:', jobId)
    console.log('Segment ID:', segmentId)
    
    setIsLoadingTbMatches(true)
    setTbMatchesError(null)
    
    try {
      const response = await getTbMatches(Number(jobId), segmentId) as TbMatchesResponse
      console.log('=== TB MATCHES API RESPONSE ===')
      console.log('Full response:', response)
      
      if (response?.success && response?.data?.matches) {
        setTbMatches(response.data.matches)
        console.log('TB matches loaded:', response.data.matches.length)
      } else {
        console.log('No TB matches found or API response failed')
        setTbMatches([])
      }
    } catch (err: any) {
      console.error('=== TB MATCHES API ERROR ===')
      console.error('Error details:', err)
      setTbMatchesError(`Error loading TB matches: ${err?.message || 'Unknown error'}`)
      setTbMatches([])
    } finally {
      setIsLoadingTbMatches(false)
    }
  }

  // Fetch segments and file data from API
  const fetchData = async () => {
    console.log('=== FETCHING DATA ===')
    console.log('Job ID:', jobId)
    console.log('API URL:', `/jobs/${jobId}/file-data/`)
    
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await apiRequest(`/jobs/${jobId}/file-data/`, 'GET') as FileDataResponse
      console.log('=== API RESPONSE ===')
      console.log('Full response:', response)
      console.log('Response success:', response?.success)
      console.log('Response data:', response?.data)
      
      if (response?.success && response?.data) {
        setFileData(response.data)
        
        // Transform API data to LQASegment format
        const transformedSegments: LQASegment[] = response.data.file_data.map((item, index) => ({
          segmentId: item.segment_order.toString(),
          source: item.source_text,
          target: item.target_text,
          editedTarget: "",
          rationale: "",
          errors: [],
          tb_matches: [] // Will be populated from separate API call if needed
        }))
        
        console.log('=== TRANSFORMED SEGMENTS ===')
        console.log('Number of segments:', transformedSegments.length)
        console.log('First segment:', transformedSegments[0])
        
        setSegments(transformedSegments)
      } else {
        console.error('API response failed:', response)
        setError('Failed to fetch data')
      }
    } catch (err: any) {
      console.error('=== API ERROR ===')
      console.error('Error details:', err)
      console.error('Error message:', err?.message)
      setError(`Error loading data: ${err?.message || 'Unknown error'}`)
    } finally {
      setIsLoading(false)
      console.log('=== LOADING COMPLETE ===')
    }
  }

  // Hydration fix: Set mounted state after client-side hydration
  useEffect(() => {
    console.log('=== COMPONENT MOUNTED ===')
    setIsMounted(true)
  }, [])

  // Fetch data on mount (client-side only)
  useEffect(() => {
    console.log('=== API USEEFFECT TRIGGERED ===')
    console.log('isMounted:', isMounted)
    console.log('jobId:', jobId)
    
    if (isMounted && jobId) {
      console.log('Starting data fetch for job:', jobId)
      fetchData()
    } else if (!isMounted) {
      console.log('Component not mounted yet, waiting...')
    } else if (!jobId) {
      console.log('No job ID provided')
    }
  }, [isMounted, jobId])



  useEffect(() => {
    if (currentSegment) {
      setEditedTarget(currentSegment.editedTarget)
      setEditedRationale(currentSegment.rationale)
      setErrors([...currentSegment.errors])
      setTrackChanges(true) // Reset track changes to enabled when switching segments
      
      // Fetch TB matches for the current segment
      fetchTbMatches(currentSegment.segmentId)
    }
  }, [currentSegmentIndex, currentSegment])

  const handleAccept = () => {
    console.log('Accepted segment:', currentSegment?.segmentId)
    if (currentSegmentIndex < segments.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleReject = () => {
    console.log('Rejected segment:', currentSegment?.segmentId)
    if (currentSegmentIndex < segments.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleEdit = () => {
    setIsEditMode(true)
    setHasChanges(false)
  }

  const handleSubmit = () => {
    console.log('Submitted changes for segment:', currentSegment?.segmentId)
    setIsEditMode(false)
    setHasChanges(false)
    if (currentSegmentIndex < segments.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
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

  const addError = () => {
    if (errors.length < 3) {
      setErrors([...errors, { category: "Accuracy - Mistranslation", severity: "Minor" }])
      setHasChanges(true)
    }
  }

  const removeError = (index: number) => {
    setErrors(errors.filter((_, i) => i !== index))
    setHasChanges(true)
  }

  const updateError = (index: number, field: 'category' | 'severity', value: string) => {
    const newErrors = [...errors]
    newErrors[index] = { ...newErrors[index], [field]: value }
    setErrors(newErrors)
    setHasChanges(true)
  }

  // Handler functions
  const handleSegmentSelect = (segmentId: string) => {
    const segmentIndex = segments.findIndex(seg => seg.segmentId === segmentId)
    if (segmentIndex !== -1) {
      setCurrentSegmentIndex(segmentIndex)
    }
  }



  // Keyboard shortcuts - only on client side
  useEffect(() => {
    if (!isMounted) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          if (currentSegmentIndex > 0) {
            setCurrentSegmentIndex(prev => prev - 1)
          }
          break
        case 'ArrowRight':
          e.preventDefault()
          if (currentSegmentIndex < segments.length - 1) {
            setCurrentSegmentIndex(prev => prev + 1)
          }
          break
        case 'a':
        case 'A':
          if (!isEditMode) {
            e.preventDefault()
            handleAccept()
          }
          break
        case 'r':
        case 'R':
          if (!isEditMode) {
            e.preventDefault()
            handleReject()
          }
          break
        case 'e':
        case 'E':
          if (!isEditMode) {
            e.preventDefault()
            handleEdit()
          }
          break
        case 'Enter':
          if (isEditMode && e.ctrlKey && hasChanges) {
            e.preventDefault()
            handleSubmit()
          }
          break
        case 'Escape':
          if (isEditMode) {
            e.preventDefault()
            handleCancel()
          }
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMounted, currentSegmentIndex, isEditMode, hasChanges])

  // Hydration fix: Show loading skeleton during SSR and initial hydration
  if (!isMounted) {
    return (
      <div className="h-screen w-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <p className="text-gray-600">Loading reviewer...</p>
        </div>
      </div>
    )
  }

  // Show loading state while fetching data
  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <p className="text-gray-600">Loading segments...</p>
          <div className="text-xs text-gray-500 text-center">
            <p>Job ID: {jobId}</p>
            <p>Mounted: {isMounted ? 'Yes' : 'No'}</p>
            <p>Check console for detailed logs</p>
          </div>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="h-screen w-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-md">
          <div className="text-red-600 text-center">
            <p className="text-lg font-semibold">Error Loading Data</p>
            <p className="text-sm">{error}</p>
          </div>
          <Button onClick={fetchData} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    )
  }

  // Show no data state
  if (segments.length === 0) {
    return (
      <div className="h-screen w-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <p className="text-gray-600 text-lg">No data available</p>
          <p className="text-gray-500 text-sm">No segments found for this job</p>
        </div>
      </div>
    )
  }

  if (!currentSegment) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  return (
    <TooltipProvider>
      <div className="h-screen w-screen bg-gray-50 flex overflow-hidden" suppressHydrationWarning>
        {/* Context Drawer - Client only */}
        {isMounted && (
          <ContextDrawer
            isOpen={showContextDrawer}
            onClose={() => setShowContextDrawer(false)}
            fileData={fileData?.file_data || null}
            currentSegmentId={currentSegment.segmentId}
            sourceFilter={sourceFilter}
            targetFilter={targetFilter}
            onSourceFilterChange={setSourceFilter}
            onTargetFilterChange={setTargetFilter}
            onSegmentSelect={handleSegmentSelect}
            isLoading={false}
            error={null}
            onRetry={fetchData}
          />
        )}

        {/* TB Matches Drawer - Client only */}
        {isMounted && (
          <TbMatchesDrawer
            isOpen={showTbMatchesDrawer}
            onClose={() => setShowTbMatchesDrawer(false)}
            tbMatches={tbMatches}
            isLoading={isLoadingTbMatches}
            error={tbMatchesError}
            onRetry={() => currentSegment && fetchTbMatches(currentSegment.segmentId)}
          />
        )}

        {/* Main Content */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          showContextDrawer ? 'ml-0' : 'ml-0'
        }`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg flex-shrink-0">
          <div className="max-w-full mx-auto px-2 py-2">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.close()
                  }
                }}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Close
              </Button>
              
              <div className="flex items-center gap-3">
                <span className="text-sm opacity-90">{fileName}</span>
                <Badge variant="secondary" className="bg-white/20 text-white">
                  Segment {currentSegment.segmentId}
                </Badge>
                <span className="text-sm opacity-80">
                  ({currentSegmentIndex + 1} of {segments.length})
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentSegmentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentSegmentIndex === 0}
                  className="text-white hover:bg-white/20"
                  title="Previous (←)"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentSegmentIndex(prev => Math.min(segments.length - 1, prev + 1))}
                  disabled={currentSegmentIndex === segments.length - 1}
                  className="text-white hover:bg-white/20"
                  title="Next (→)"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-2 overflow-hidden">
          <div className="max-w-full mx-auto h-full flex flex-col space-y-3 px-2">
            {/* Context and TB Match Buttons */}
            <div className="flex items-center justify-between flex-shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowContextDrawer(!showContextDrawer)}
                className="flex items-center gap-2 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-800"
              >
                {showContextDrawer ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                Full Context
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTbMatchesDrawer(!showTbMatchesDrawer)}
                className="flex items-center gap-2 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-800"
              >
                {showTbMatchesDrawer ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                TB Matches
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-3 flex-1 min-h-0">
              {/* Left Column - Source and Target */}
              <div className="col-span-3 space-y-3 overflow-hidden">
                <SegmentEditor
                  source={currentSegment.source}
                  target={currentSegment.target}
                  editedTarget={editedTarget}
                  rationale={editedRationale}
                  isEditMode={isEditMode}
                  trackChanges={trackChanges}
                  onEditedTargetChange={(value) => {
                    setEditedTarget(value)
                            setHasChanges(true)
                          }}
                  onRationaleChange={(value) => {
                    setEditedRationale(value)
                            setHasChanges(true)
                          }}
                  onTrackChangesToggle={() => setTrackChanges(!trackChanges)}
                  generateWordLevelDiff={(original, modified) => generateWordLevelDiff(original, modified, trackChanges)}
                />
              </div>

              {/* Right Column - Errors Section */}
              <div className="col-span-1">
                <ErrorSection
                  errors={errors}
                  isEditMode={isEditMode}
                  onAddError={addError}
                  onRemoveError={removeError}
                  onUpdateError={updateError}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <ActionButtons
              isEditMode={isEditMode}
              hasChanges={hasChanges}
              onAccept={handleAccept}
              onReject={handleReject}
              onEdit={handleEdit}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        </div>
        </div>

        {/* Context Dialog - Client only */}
        {isMounted && (
          <ContextDialog
            open={showContextDialog}
            onOpenChange={setShowContextDialog}
            fileData={fileData?.file_data || null}
            currentSegmentId={currentSegment.segmentId}
            isLoading={false}
            error={null}
            onRetry={fetchData}
          />
        )}

        {/* TB Matches Dialog - Client only */}
        {isMounted && (
          <TbMatchesDialog
            open={showTbMatchesDialog}
            onOpenChange={setShowTbMatchesDialog}
            tbMatches={tbMatches.map(match => ({
              src: match.source,
              trg: match.target,
              score: match.score || 0
            }))}
            isLoading={isLoadingTbMatches}
            error={tbMatchesError}
            onRetry={() => currentSegment && fetchTbMatches(currentSegment.segmentId)}
          />
        )}
      </div>
    </TooltipProvider>
  )
}
