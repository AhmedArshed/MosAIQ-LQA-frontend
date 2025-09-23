"use client"

import { useState } from "react"
import { AppSidebar } from "./components/app-sidebar"
import { JobHeader } from "./components/job-detail/job-header"
import { VendorAssignment } from "./components/job-detail/vendor-assignment"
import { StagePopup } from "./components/stage-popup"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Activity,
  Bot,
  Users,
  Eye,
  Calendar,
  FileText,
  Globe,
  Target,
  AlertTriangle,
  Info,
  CheckCircle,
  Clock,
  XCircle,
  Bell,
} from "lucide-react"
import { Download } from "lucide-react"
import { useEffect } from "react"
import { getJobFileDetails, getJobsCurrentStatus, downloadJobFile, getProcessingStatistics, downloadScorecard } from '@/services/jobService'
import { useAppSelector } from '@/store/hooks'

interface JobDetailPageProps {
  job: {
    id: string
    name: string
    language: string
    stages: any[]
    status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
    progress: number
  }
  onBack: () => void
}

export function JobDetailPage({ job, onBack }: JobDetailPageProps) {
  const { token } = useAppSelector((s: any) => s.auth)
  const [selectedStage, setSelectedStage] = useState<any>(null)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [showErrorBreakdown, setShowErrorBreakdown] = useState(false)
  const [statsData, setStatsData] = useState<any>(null)
  const [assignments, setAssignments] = useState<{ [key: string]: any }>({})
  const [activeAssignmentStage, setActiveAssignmentStage] = useState<string>("")
  const [fileDetails, setFileDetails] = useState<{ job_id: number; job_name?: string; created_at?: string; total_segments: number; total_words: number; source_language: string; target_language: string } | null>(null)
  const [isMetaLoading, setIsMetaLoading] = useState<boolean>(false)

  const jobDetails = {
    ...job,
    sourceLanguage: "English (US)",
    targetLanguage: job.language,
    createdBy: "John Smith",
    createdOn: "Nov 25, 2024",
    dueDate: "Dec 15, 2024",
    wordCount: 12450,
    fileType: "XLIFF",
    priority: "high" as const,
  }

  const totalTasks = 50

  // Sequential workflow data - AI and Reviewer1 complete, Translator needs assignment
  const workflowData = {
    aiProcessing: {
      totalSegments: 1250,
      evaluatedSegments: 1250,
      flaggedSegments: 89,
      totalErrors: 156,
      errorBreakdown: [
        { severity: "critical" as const, category: "Grammar", count: 23 },
        { severity: "major" as const, category: "Terminology", count: 45 },
        { severity: "minor" as const, category: "Style", count: 67 },
        { severity: "suggestion" as const, category: "Fluency", count: 21 },
      ],
      status: "completed" as const,
    },
    reviewer1: {
      errorsGiven: 156,
      acceptedErrors: 156,
      rejectedErrors: 0,
      editedErrors: 0,
      status: "completed" as const,
      assignedTo: "Sarah Johnson",
    },
    translator: {
      errorsGiven: 0,
      acceptedErrors: 0,
      rejectedErrors: 0,
      status: "pending" as const,
      needsAssignment: true,
    },
    reviewer2: {
      errorsGiven: 0,
      acceptedErrors: 0,
      rejectedErrors: 0,
      editedErrors: 0,
      status: "pending" as const,
      needsAssignment: true,
    },
    adjudication: {
      errorsGiven: 0,
      preferencesApplied: 0,
      status: "pending" as const,
    },
  }

  const stages = [
    {
      name: "AI Processing",
      progress: 100,
      color: "bg-blue-500",
      status: "completed",
      data: workflowData.aiProcessing,
      needsAssignment: false,
    },
    {
      name: "Reviewer 1",
      progress: 100,
      color: "bg-purple-500",
      status: "completed",
      data: workflowData.reviewer1,
      needsAssignment: false,
    },
    {
      name: "Translator",
      progress: 0,
      color: "bg-orange-500",
      status: "pending",
      data: workflowData.translator,
      needsAssignment: true,
    },
    {
      name: "Reviewer 2",
      progress: 0,
      color: "bg-yellow-500",
      status: "pending",
      data: workflowData.reviewer2,
      needsAssignment: true,
    },
    {
      name: "Arbitrator",
      progress: 0,
      color: "bg-green-500",
      status: "pending",
      data: workflowData.adjudication,
      needsAssignment: false,
    },
  ]

  const [stagesState, setStagesState] = useState(stages)
  const overallProgress = stagesState.reduce((acc, stage) => acc + stage.progress, 0) / stagesState.length

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "in-progress":
        return <Clock className="w-4 h-4 text-blue-600" />
      default:
        return <XCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-gray-100 text-gray-600"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800"
      case "major":
        return "bg-orange-100 text-orange-800"
      case "minor":
        return "bg-yellow-100 text-yellow-800"
      case "suggestion":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  const handleStageClick = (stage: any) => {
    if (stage.needsAssignment && !assignments[stage.name]) {
      // If clicking on the same stage that's already active for assignment, hide it
      if (activeAssignmentStage === stage.name) {
        setActiveAssignmentStage("")
        setSelectedStage(null)
      } else {
        // Set this stage as the active assignment stage for the bottom section
        setActiveAssignmentStage(stage.name)
        // Clear any selected stage details
        setSelectedStage(null)
      }
    } else {
      // Show stage details
      setSelectedStage(stage)
      // Clear any active assignment stage
      setActiveAssignmentStage("")
    }
  }

  const handleAssignment = (assigneeData: any) => {
    if (activeAssignmentStage && assigneeData) {
      // Update assignments
      setAssignments((prev) => ({
        ...prev,
        [activeAssignmentStage]: {
          id: assigneeData.id,
          name: assigneeData.name,
          email: assigneeData.email,
          assignedDate: new Date().toLocaleDateString(),
          status: "assigned",
        },
      }))

      // Clear active assignment stage and selected stage
      setActiveAssignmentStage("")
      setSelectedStage(null)

      // Show success message
      alert(`Email sent to ${assigneeData.name} successfully!`)
    }
  }

  const handleRemoveAssignment = () => {
    if (activeAssignmentStage) {
      setAssignments((prev) => {
        const updated = { ...prev }
        delete updated[activeAssignmentStage]
        return updated
      })
      setActiveAssignmentStage("")
      setSelectedStage(null)
    }
  }

  // Get the next stage that needs assignment
  const getNextAssignmentStage = () => {
    return stages.find((stage) => stage.needsAssignment && !assignments[stage.name])
  }

  const nextAssignmentStage = getNextAssignmentStage()

  // Poll current status API to update stage chips
  useEffect(() => {
    let timer: any
    const fetchStatuses = async () => {
      try {
        const res = await getJobsCurrentStatus([Number(job.id)])
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const jobInfo = res.data[0]
          // jobInfo.stages is an array of { name, status }
          const statusMap: Record<string, string> = {}
          jobInfo.stages.forEach((s: any) => {
            const key = (s.name || s.stage_name || '').toString().toLowerCase()
            const normalized = (s.status || '').toLowerCase().replace(/_/g, '-')
            if (key) statusMap[key] = normalized
          })

          setStagesState(prev => prev.map(s => {
            const key = s.name.toLowerCase()
            const status = statusMap[key] || s.status
            // Optionally adjust progress: completed=100, in-progress=50, pending=0
            const progress = status === 'completed' ? 100 : status === 'in-progress' ? 50 : 0
            return { ...s, status, progress }
          }))
        }
      } catch {}
    }

    fetchStatuses()
    timer = setInterval(fetchStatuses, 10000)
    return () => clearInterval(timer)
  }, [job.id])

  // Fetch metadata when the page opens
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        setIsMetaLoading(true)
        const res = await getJobFileDetails(Number(job.id))
        if (res.success && res.data) {
          setFileDetails(res.data)
        } else {
          setFileDetails(null)
        }
      } finally {
        setIsMetaLoading(false)
      }
    }
    fetchMeta()
  }, [job.id])

  return (
    <div className="min-h-screen bg-white">
      {/* Sidebar */}
      {/* <AppSidebar currentPage="jobs" showBackButton={true} backButtonText="Back to Jobs" onBack={onBack} /> */}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <JobHeader job={{ ...jobDetails, name: fileDetails?.job_name || jobDetails.name }} onBack={onBack} />

        <main className="flex-1 p-4 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-4">
            {/* Metadata cards (Language Pair, Segments, Words, Created At) */}
            <div className="grid grid-cols-4 gap-3">
              <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-purple-50 border border-purple-100 flex items-center justify-center">
                    <Globe className="w-3.5 h-3.5 text-purple-600" />
                  </div>
                  <div>
                    <span className="chip bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 px-2 py-1 rounded-full text-xs font-medium border border-purple-200">
                      {fileDetails ? `${(fileDetails.source_language || '').toUpperCase()} → ${(fileDetails.target_language || '').toUpperCase()}` : (isMetaLoading ? '...' : '—')}
                    </span>
                    <div className="text-xs text-gray-500 mt-1">Language Pair</div>
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center">
                    <Target className="w-3.5 h-3.5 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">{fileDetails ? fileDetails.total_segments : (isMetaLoading ? '...' : '—')}</div>
                    <div className="text-xs text-gray-500">Segments</div>
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-green-50 border border-green-100 flex items-center justify-center">
                    <FileText className="w-3.5 h-3.5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">{fileDetails ? fileDetails.total_words : (isMetaLoading ? '...' : '—')}</div>
                    <div className="text-xs text-gray-500">Words</div>
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
                    <Calendar className="w-3.5 h-3.5 text-red-600" />
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">{fileDetails?.created_at ? new Date(fileDetails.created_at).toLocaleDateString() : (isMetaLoading ? '...' : '—')}</div>
                    <div className="text-xs text-gray-500">Created At</div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Workflow Progress - Sequential Design */}
            <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-gray-700" />
                  <h2 className="text-base font-semibold text-gray-900">Workflow Progress</h2>
                </div>
                <div className="text-lg font-semibold text-gray-900">{Math.round(overallProgress)}%</div>
              </div>

              {/* Stage Progress Cards */}
              <div className="grid grid-cols-5 gap-3 mb-4">
                {stagesState.map((stage, index) => {
                  const Icon = stage.name === "AI Processing" ? Bot : Users
                  const hasIssues = stage.name === "AI Processing" && workflowData.aiProcessing.totalErrors > 0
                  const needsAction = stage.needsAssignment && !assignments[stage.name]
                  const isAssigned = assignments[stage.name]
                  const isActiveAssignment = activeAssignmentStage === stage.name
                  const isSelectedStage = selectedStage?.name === stage.name
                  const isActive = isActiveAssignment || isSelectedStage

                  return (
                    <button
                      key={stage.name}
                      onClick={async () => {
                        // Select the card and fetch latest statistics for this stage
                        handleStageClick(stage)
                        const sourceMap: Record<string, any> = {
                          'ai processing': 'ai_processing',
                          'reviewer 1': 'first_reviewer',
                          'translator': 'translator',
                          'reviewer 2': 'reviewer2',
                          'arbitrator': 'arbitrator',
                        }
                        const source = sourceMap[stage.name.toLowerCase()] || 'ai_processing'
                        const resp = await getProcessingStatistics(Number(job.id), source)
                        if (resp.success) {
                          setStatsData(resp.data)
                        } else {
                          setStatsData(null)
                        }
                      }}
                      className={`bg-white border border-gray-200 rounded-[12px] p-3 hover:shadow-sm transition-all text-left relative ${
                        isActive 
                          ? "border-[#35b083] bg-[#35b083]/5 hover:border-[#35b083]" 
                          : "hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-semibold text-gray-900">{stage.name}</div>
                        {stage.name !== "AI Processing" && (
                          <span
                            role="button"
                            aria-label={`Open ${stage.name} viewer`}
                            tabIndex={0}
                            className="h-7 w-7 flex items-center justify-center rounded-md transition-all duration-150 hover:text-[#2b7a66] hover:bg-gray-100 hover:shadow-sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              const stageName = stage.name.toLowerCase().replace(/\s+/g, '-')
                              const stageRoutes: { [key: string]: string } = {
                                'ai-processing': `/review/${job.id}`,
                                'reviewer-1': `/review/${job.id}`,
                                'translator': `/translator/${job.id}`,
                                'reviewer-2': `/reviewer2/${job.id}`,
                                'adjudication': `/arbitrator/${job.id}`,
                                'arbitrator': `/arbitrator/${job.id}`,
                              }
                              const route = stageRoutes[stageName] || `/review/${job.id}`
                              if (typeof window !== 'undefined') {
                                window.open(route, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                const stageName = stage.name.toLowerCase().replace(/\s+/g, '-')
                                const stageRoutes: { [key: string]: string } = {
                                  'ai-processing': `/review/${job.id}`,
                                  'reviewer-1': `/review/${job.id}`,
                                  'translator': `/translator/${job.id}`,
                                  'reviewer-2': `/reviewer2/${job.id}`,
                                  'adjudication': `/arbitrator/${job.id}`,
                                  'arbitrator': `/arbitrator/${job.id}`,
                                }
                                const route = stageRoutes[stageName] || `/review/${job.id}`
                                if (typeof window !== 'undefined') {
                                  window.open(route, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
                                }
                              }
                            }}
                          >
                            <Eye className="w-4 h-4 text-gray-600" />
                          </span>
                        )}
                      </div>
                      <div className="mb-2">
                        <div className="flex items-center gap-2 text-xs text-gray-700">
                          <span>Status:</span>
                          {(() => {
                            const status = (stage.status || '').toLowerCase().replace(/_/g, '-')
                            const cls = status === 'completed'
                              ? 'bg-[rgba(5,150,105,0.12)] text-[#065f46] border-[rgba(5,150,105,0.35)]'
                              : status === 'in-progress'
                                ? 'bg-[rgba(59,130,246,0.12)] text-[#1e3a8a] border-[rgba(59,130,246,0.35)]'
                                : 'bg-[rgba(247,206,70,0.15)] text-[#8a6b11] border-[rgba(247,206,70,0.45)]'
                            return (
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] tracking-wide border ${cls}`} style={{ letterSpacing: '0.2px' }}>
                                {(status || 'pending').replace('-', ' ')}
                              </span>
                            )
                          })()}
                        </div>
                        {/* Progress bar */}
                        {(() => {
                          const status = (stage.status || '').toLowerCase().replace(/_/g, '-')
                          const barCls = status === 'completed'
                            ? 'bg-green-500'
                            : status === 'in-progress'
                              ? 'bg-blue-500'
                              : 'bg-gray-300'
                          return (
                            <div className="my-2">
                              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div className={`h-1.5 rounded-full transition-all duration-300 ${barCls}`} style={{ width: `${stage.progress}%` }} />
                              </div>
                      </div>
                          )
                        })()}
                      </div>

                      {/* Assignment Status */}
                      {isAssigned && (
                        <div className="text-xs text-green-600 mb-1 font-medium">Assigned to {isAssigned.name}</div>
                      )}

                      {/* Action Required removed as requested */}

                      {/* Card footer actions */}
                      <div className="mt-4 flex items-center justify-between">
                        <span
                          role="button"
                          tabIndex={0}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                          onClick={async (e) => {
                            e.stopPropagation()
                            try {
                              // Decide file type based on stage
                              const map: Record<string, any> = {
                                'ai processing': 'ai_processed',
                                'reviewer 1': 'first_review_processed',
                                'translator': 'translator_processed',
                                'reviewer 2': 'reviewer2_processed',
                                'arbitrator': 'arbitrator_processed',
                              }
                              const key = stage.name.toLowerCase()
                              const type = map[key] || 'original'
                              const blob = await downloadJobFile(Number(job.id), type, token)
                              const url = window.URL.createObjectURL(blob)
                              const a = document.createElement('a')
                              a.href = url
                              a.download = `${job.name || 'job'}_${type}.zip`
                              document.body.appendChild(a)
                              a.click()
                              a.remove()
                              window.URL.revokeObjectURL(url)
                            } catch (err) {
                              console.error('Download failed:', err)
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                            }
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </span>

                        {(() => {
                          const statusLower = (stage.status || '').toLowerCase().replace(/_/g, '-')
                          const canComplete = statusLower === 'completed'
                          const baseCls = 'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors border'
                          const enabledCls = 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          const disabledCls = 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                          return (
                            <span
                              role="button"
                              tabIndex={0}
                              aria-disabled={!canComplete}
                              className={`${baseCls} ${canComplete ? enabledCls : disabledCls}`}
                              title={canComplete ? '' : 'Please complete this stage to enable this action'}
                              onClick={(e) => {
                                e.stopPropagation()
                                if (!canComplete) return
                                // TODO: mark stage complete callback
                              }}
                              onKeyDown={(e) => {
                                if (!canComplete) return
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  // TODO: mark stage complete callback (keyboard)
                                }
                              }}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Complete
                            </span>
                          )
                        })()}
                      </div>

                      {/* No inline view details inside card */}
                    </button>
                  )
                })}
              </div>

              {/* Selected Stage Details */}
              {selectedStage && (
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {selectedStage.name === "AI Processing" ? (
                        <Bot className="w-4 h-4" />
                      ) : selectedStage.name === "Adjudication" ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <Users className="w-4 h-4" />
                      )}
                      <h3 className="text-sm font-semibold">{selectedStage.name} Details</h3>
                      <Badge className={`text-xs h-4 px-2 ${getStatusColor(selectedStage.status)}`}>
                        {selectedStage.status}
                      </Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedStage(null)} className="h-6 w-6 p-0">
                      ×
                    </Button>
                  </div>

                  {/* Stage-specific content */}
                  {selectedStage.name === "AI Processing" && (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-gray-900">{fileDetails?.total_segments ?? '—'}</div>
                        <div className="text-xs text-gray-600">Total Segments</div>
                      </div>
                      <div className="bg-orange-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-orange-600">{statsData?.flagged_errors ?? 0}</div>
                        <div className="text-xs text-gray-600">Flagged</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-red-600">{statsData?.error_statistics?.total_flagged_errors ?? 0}</div>
                        <div className="text-xs text-gray-600">Errors</div>
                      </div>
                    </div>
                  )}

                  {selectedStage.name === "Reviewer 1" && (
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-gray-900">{(statsData?.action_distribution?.reject ?? 0) + (statsData?.action_distribution?.accept ?? 0) + (statsData?.action_distribution?.edit ?? 0)}</div>
                        <div className="text-xs text-gray-600">Total Reviewed</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-green-600">{statsData?.action_distribution?.accept ?? 0}</div>
                        <div className="text-xs text-gray-600">Accepted</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-red-600">{statsData?.action_distribution?.reject ?? 0}</div>
                        <div className="text-xs text-gray-600">Rejected</div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-blue-600">{statsData?.action_distribution?.edit ?? 0}</div>
                        <div className="text-xs text-gray-600">Edited</div>
                      </div>
                    </div>
                  )}

                  {/* Global View Details for any selected stage when stats are available */}
                  {statsData && (
                    <div className="mt-5 flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowErrorBreakdown(true)}
                        className="h-7 text-xs bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 hover:text-amber-700"
                      >
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        View Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const sourceMap: Record<string, any> = {
                            'ai processing': 'ai_processing',
                            'reviewer 1': 'first_reviewer',
                            'translator': 'translator',
                            'reviewer 2': 'reviewer2',
                            'arbitrator': 'arbitrator',
                          }
                          const source = sourceMap[selectedStage.name.toLowerCase()] || 'ai_processing'
                          try {
                            const blob = await downloadScorecard(Number(job.id), source, token)
                            const url = window.URL.createObjectURL(blob)
                            const a = document.createElement('a')
                            a.href = url
                            a.download = `${job.name || 'job'}_${source}_scorecard.zip`
                            document.body.appendChild(a)
                            a.click()
                            a.remove()
                            window.URL.revokeObjectURL(url)
                          } catch (e) {
                            console.error('Scorecard download failed:', e)
                          }
                        }}
                        className="h-7 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download Scorecard
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Modified Vendor Assignment - Now handles all assignments */}
            {activeAssignmentStage && (
              <VendorAssignment
                totalTasks={totalTasks}
                assignment={assignments[activeAssignmentStage] || null}
                assignmentStage={activeAssignmentStage}
                onAssignVendor={handleAssignment}
                onRemoveVendor={handleRemoveAssignment}
              />
            )}
          </div>
        </main>
      </div>

      {/* Error Breakdown Dialog */}
      <Dialog open={showErrorBreakdown} onOpenChange={setShowErrorBreakdown}>
        <DialogContent className="max-w-2xl max-h-[75vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              {statsData?.source ? String(statsData.source).replace('_', ' ') : 'Stage'} - Statistics
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {statsData?.source === 'ai_processing' ? (
              <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-orange-50 rounded">
                    <div className="text-xl font-bold text-orange-600">{statsData?.flagged_errors ?? 0}</div>
                    <div className="text-xs text-gray-600">Flagged Errors</div>
                  </div>
              <div className="text-center p-3 bg-red-50 rounded">
                    <div className="text-xl font-bold text-red-600">{statsData?.error_statistics?.total_flagged_errors ?? 0}</div>
                <div className="text-xs text-gray-600">Total Errors</div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2">Error Breakdown by Category</h4>
                  <div className="space-y-1 max-h-56 overflow-auto pr-1">
                    {statsData?.error_statistics?.error_breakdown_by_category && Object.entries(statsData.error_statistics.error_breakdown_by_category).map(([k,v]: any) => (
                      <div key={k} className="flex items-center justify-between p-2 border rounded">
                        <span className="text-sm">{k}</span>
                        <span className="text-sm font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2">Error Breakdown by Severity</h4>
                  <div className="space-y-1 max-h-40 overflow-auto pr-1">
                    {statsData?.error_statistics?.error_breakdown_by_severity && Object.entries(statsData.error_statistics.error_breakdown_by_severity).map(([k,v]: any) => (
                      <div key={k} className="flex items-center justify-between p-2 border rounded">
                        <span className="text-sm">{k}</span>
                        <span className="text-sm font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-orange-50 rounded">
                    <div className="text-xl font-bold text-orange-600">{statsData?.flagged_errors ?? 0}</div>
                    <div className="text-xs text-gray-600">Flagged</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <div className="text-xs text-gray-600">Action Distribution</div>
                  </div>
                </div>
                <div className="space-y-1 max-h-56 overflow-auto pr-1">
                  {statsData?.action_distribution && Object.entries(statsData.action_distribution).map(([k,v]: any) => (
                    <div key={k} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm capitalize">{k}</span>
                      <span className="text-sm font-semibold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold mb-3">Error Distribution</h4>
              <div className="space-y-2 max-h-56 overflow-auto pr-1">
                {workflowData.aiProcessing.errorBreakdown.map((error, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Badge className={`text-xs h-4 px-2 ${getSeverityColor(error.severity)}`}>{error.severity}</Badge>
                      <span className="text-sm font-medium">{error.category}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900">{error.count}</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((error.count / workflowData.aiProcessing.totalErrors) * 100)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {statsData && (
            <div className="bg-blue-50 p-3 rounded">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-xs text-blue-800">
                  <p className="font-medium mb-1">Analysis Summary</p>
                  <p>Job: {statsData?.job_name} • Source: {String(statsData?.source || '').replace('_', ' ')}</p>
                </div>
              </div>
            </div>)}
          </div>
        </DialogContent>
      </Dialog>

      <StagePopup stage={selectedStage} isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </div>
  )
}
