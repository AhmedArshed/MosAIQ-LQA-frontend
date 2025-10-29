"use client"

import { useState, useEffect } from "react"
import { JobHeader } from "./components/job-detail/job-header"
import { VendorAssignment } from "./components/job-detail/vendor-assignment"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Calendar, FileText, Globe, Target, CheckCircle, Clock, XCircle, Activity, Bot, Eye, Undo2, Download, FileDown, FileSpreadsheet, AlertTriangle, Info } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { StagePopup } from "./components/stage-popup"
import { getJobFileDetails, getJobsCurrentStatus, downloadJobFile, getProcessingStatistics, downloadScorecard, submitFirstReviewerStage, submitTranslatorStage, submitReviewer2Stage, submitArbitratorStage, getJobAssignment, updateJobAssignment, getJobProjectInfo, undoJobStage } from '@/services/jobService'
import { getUsers } from '@/services/userService'
import { useAppSelector } from '@/store/hooks'
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { SubmitStageConfirmationModal } from "./components/job-reviewer/components/SubmitStageConfirmationModal"
import { UndoConfirmationModal } from "./components/job-detail/UndoConfirmationModal"
import { ReassignDialog } from "./components/job-detail/ReassignDialog"
import { ErrorBreakdownDialog } from "./components/job-detail/ErrorBreakdownDialog"
import { StageDetails } from "./components/job-detail/StageDetails"
import { WorkflowProgress } from "./components/job-detail/WorkflowProgress"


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
  const { token, user } = useAppSelector((s: any) => s.auth)
  const [selectedStage, setSelectedStage] = useState<any>(null)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [showErrorBreakdown, setShowErrorBreakdown] = useState(false)
  const [statsData, setStatsData] = useState<any>(null)
  const [assignments, setAssignments] = useState<{ [key: string]: any }>({})
  const [activeAssignmentStage, setActiveAssignmentStage] = useState<string>("")
  const [fileDetails, setFileDetails] = useState<{ job_id: number; job_name?: string; created_at?: string; total_segments: number; total_words: number; source_language: string; target_language: string; project_id?: number; project_name?: string } | null>(null)
  const [isMetaLoading, setIsMetaLoading] = useState<boolean>(false)
  const [reassignOpen, setReassignOpen] = useState(false)
  const [reassignUserId, setReassignUserId] = useState<string>("")
  const [reassignRole, setReassignRole] = useState<'reviewer' | 'translator' | 'arbitrator' | null>(null)
  const [reassignStageName, setReassignStageName] = useState<string>("")
  const [reassignExpanded, setReassignExpanded] = useState(false)
  const [userOptions, setUserOptions] = useState<Array<{ id: number; name: string }>>([])
  const [isUsersLoading, setIsUsersLoading] = useState(false)
  const [projectBreadcrumb, setProjectBreadcrumb] = useState<{ id?: number; name?: string; created_by?: string } | null>(null)
  const [undoModalOpen, setUndoModalOpen] = useState(false)
  const [stageToUndo, setStageToUndo] = useState<any>(null)
  const [assignmentLoading, setAssignmentLoading] = useState<{ [key: string]: boolean }>({})
  
  // Submit stage confirmation modal state
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const [stageToSubmit, setStageToSubmit] = useState<any>(null)
  const [isSubmittingStage, setIsSubmittingStage] = useState(false)
  
  // Undo stage loading state
  const [isUndoingStage, setIsUndoingStage] = useState(false)

  // Function to refresh job status without page reload
  const refreshJobStatus = async () => {
    try {
      const res = await getJobsCurrentStatus([Number(job.id)])
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        const jobInfo = res.data[0]
        const statusMap: Record<string, string> = {}
        jobInfo.stages.forEach((s: any) => {
          const key = (s.name || s.stage_name || '').toString().toLowerCase()
          const normalized = (s.status || '').toLowerCase().replace(/_/g, '-')
          if (key) statusMap[key] = normalized
        })

        // Extract current_stage from API response
        console.log('API Response jobInfo:', jobInfo)
        console.log('current_stage from API:', jobInfo.current_stage)
        if (jobInfo.current_stage) {
          setCurrentStage(jobInfo.current_stage)
          console.log('Set currentStage to:', jobInfo.current_stage)
        }

        setStagesState(prev => prev.map(s => {
          const key = s.name.toLowerCase()
          const status = statusMap[key] || s.status
          const progress = status === 'completed' ? 100 : status === 'in-progress' ? 50 : 0
          return { ...s, status, progress }
        }))
      }
    } catch (error) {
      // Error refreshing job status
    }
  }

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
  // Fetch project info for breadcrumb
  useEffect(() => {
    let isCancelled = false
    const loadProject = async () => {
      try {
        const info = await getJobProjectInfo(Number(job.id))
        if (!isCancelled && info?.success) {
          setProjectBreadcrumb({ id: info.project_id, name: info.project_name, created_by: info.created_by })
        }
      } catch {}
    }
    loadProject()
    return () => { isCancelled = true }
  }, [job.id])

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
  const [currentStage, setCurrentStage] = useState<string>("")
  const overallProgress = stagesState.reduce((acc, stage) => acc + stage.progress, 0) / stagesState.length

  const StatusIcon = ({ status }: { status: string }) => {
    const normalizedStatus = status.toLowerCase().replace(/_/g, '-')
    
    switch (normalizedStatus) {
      case 'completed':
        return <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        </div>
      case 'in-progress':
        return <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
        </div>
      default:
        return <div className="w-4 h-4 bg-gray-200 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        </div>
    }
  }


  const handleStageClick = (stage: any) => {
    // Always show stage details when clicked
    if (selectedStage?.name === stage.name) {
      // If clicking the same stage again, toggle it off
        setSelectedStage(null)
      setActiveAssignmentStage("")
      } else {
      // Show this stage's details
      setSelectedStage(stage)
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

      // Show success toast
      toast.success(`User assigned successfully!`, {
        description: `${assigneeData.name} has been assigned to ${activeAssignmentStage}.`
      })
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

  const handleUndoConfirm = async () => {
    if (stageToUndo) {
      setIsUndoingStage(true)
      try {
        const response = await undoJobStage(Number(job.id), stageToUndo.name)
        if (response.success) {
          toast.success(response.message || 'Stage submission undone successfully')
          setUndoModalOpen(false)
          setStageToUndo(null)
          // Update the stage status locally and refresh from server
          setStagesState(prev => prev.map(stage => 
            stage.name === stageToUndo.name 
              ? { ...stage, status: 'pending', progress: 0 }
              : stage
          ))
          // Refresh job status from server to ensure accuracy
          setTimeout(() => refreshJobStatus(), 1000)
        } else {
          toast.error(response.message || 'Failed to undo stage submission')
        }
      } catch (error) {
        toast.error('Failed to undo stage submission')
      } finally {
        setIsUndoingStage(false)
      }
    }
  }

  const handleSubmitStageClick = (stage: any) => {
    setStageToSubmit(stage)
    setSubmitModalOpen(true)
  }

  const handleSubmitStageConfirm = async () => {
    if (stageToSubmit) {
      setIsSubmittingStage(true)
      try {
        const stageName = stageToSubmit.name.toLowerCase()
        let response
        
        if (stageName.includes('reviewer 1') || stageName.includes('first_reviewer')) {
          response = await submitFirstReviewerStage(Number(job.id))
        } else if (stageName.includes('translator')) {
          response = await submitTranslatorStage(Number(job.id))
        } else if (stageName.includes('reviewer 2') || stageName.includes('reviewer2')) {
          response = await submitReviewer2Stage(Number(job.id))
        } else if (stageName.includes('arbitrator') || stageName.includes('adjudication')) {
          response = await submitArbitratorStage(Number(job.id))
        } else {
          throw new Error('Unknown stage type')
        }

        if (response.success) {
          toast.success(`${stageToSubmit.name} stage submitted successfully`)
          setSubmitModalOpen(false)
          setStageToSubmit(null)
          // Update the stage status locally and refresh from server
          setStagesState(prev => prev.map(stage => 
            stage.name === stageToSubmit.name 
              ? { ...stage, status: 'completed', progress: 100 }
              : stage
          ))
          // Refresh job status from server to ensure accuracy
          setTimeout(() => refreshJobStatus(), 1000)
        } else {
          toast.error(response.message || 'Failed to submit stage')
        }
      } catch (error) {
        toast.error('Failed to submit stage')
      } finally {
        setIsSubmittingStage(false)
      }
    }
  }

  // Get the next stage that needs assignment
  const getNextAssignmentStage = () => {
    return stages.find((stage) => stage.needsAssignment && !assignments[stage.name])
  }

  const nextAssignmentStage = getNextAssignmentStage()

  // Helper function to check if previous stage is completed
  const isPreviousStageCompleted = (currentStageIndex: number): boolean => {
    if (currentStageIndex === 0) {
      // First stage (AI Processing) - always allow
      return true
    }
    
    const previousStage = stagesState[currentStageIndex - 1]
    return previousStage && (previousStage.status || '').toLowerCase() === 'completed'
  }

  // Poll current status API to update stage chips
  useEffect(() => {
    let timer: any
    const fetchStatuses = async () => {
      try {
        if (!job?.id) return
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

          // Extract current_stage from API response
          console.log('Polling API Response jobInfo:', jobInfo)
          console.log('Polling current_stage from API:', jobInfo.current_stage)
          if (jobInfo.current_stage) {
            setCurrentStage(jobInfo.current_stage)
            console.log('Polling Set currentStage to:', jobInfo.current_stage)
          }

          setStagesState(prev => prev.map(s => {
            const key = s.name.toLowerCase()
            const status = statusMap[key] || s.status
            // Optionally adjust progress: completed=100, in-progress=50, pending=0
            const progress = status === 'completed' ? 100 : status === 'in-progress' ? 50 : 0
            return { ...s, status, progress }
          }))
        }
      } catch (err) {
        // Silently skip transient errors to avoid noisy console/error overlay
      }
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

  // Fetch assignment for selected stage when opened (with cache)
  useEffect(() => {
    const loadAssignment = async () => {
      const map: Record<string, any> = {
        'reviewer 1': 'reviewer',
        'translator': 'translator',
        'reviewer 2': 'reviewer',
        'arbitrator': 'arbitrator',
      }
      if (selectedStage) {
        const role = map[selectedStage.name.toLowerCase()]
        if (role) {
          // If we already have assignment state for this stage, skip API call
          if (assignments.hasOwnProperty(selectedStage.name)) {
            return
          }
          setAssignmentLoading((prev) => ({ ...prev, [selectedStage.name]: true }))
          try {
          const res = await getJobAssignment(Number(job.id), role)
          const assignment = (res as any)?.data?.assignment
          if (res.success && assignment) {
            setAssignments((prev) => ({ ...prev, [selectedStage.name]: {
              id: assignment.user_id,
              name: assignment.display_name,
              email: assignment.email,
              assignedDate: '',
              status: 'assigned'
            }}))
            } else {
              // No assignment found, set empty to show "No assignee"
              setAssignments((prev) => ({ ...prev, [selectedStage.name]: null }))
            }
          } finally {
            setAssignmentLoading((prev) => ({ ...prev, [selectedStage.name]: false }))
          }
        }
      }
    }
    loadAssignment()
  }, [selectedStage, job.id, assignments])

  return (
    <div className="min-h-screen bg-white">
      {/* Sidebar */}
      {/* <AppSidebar currentPage="jobs" showBackButton={true} backButtonText="Back to Jobs" onBack={onBack} /> */}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <JobHeader 
          job={{ ...jobDetails, name: fileDetails?.job_name || jobDetails.name }} 
          onBack={onBack}
          projectId={(projectBreadcrumb?.id ?? fileDetails?.project_id)?.toString()}
          projectName={projectBreadcrumb?.name || fileDetails?.project_name}
          isProjectLoading={!projectBreadcrumb && !fileDetails?.project_name}
        />

        <main className="flex-1 p-4 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-4">
            {/* Metadata cards (Created By, Language Pair, Segments, Words, Created At) */}
            <div className="grid grid-cols-5 gap-3">
              <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Created By</div>
                    <div className="text-lg font-semibold text-gray-900">{projectBreadcrumb?.created_by || (isMetaLoading ? '...' : '—')}</div>
                  </div>
                </div>
              </Card>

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
                  const isCurrentStageFromAPI = currentStage === stage.name || 
                    (currentStage && currentStage.toLowerCase() === stage.name.toLowerCase())
                  const isActive = isActiveAssignment || isSelectedStage || isCurrentStageFromAPI
                  
                  // Debug logging
                  if (stage.name === 'Reviewer 2' || stage.name === 'Translator' || stage.name === 'Reviewer 1') {
                    console.log(`Stage: ${stage.name}, currentStage: ${currentStage}, isCurrentStageFromAPI: ${isCurrentStageFromAPI}, isActive: ${isActive}`)
                  }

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

                        // Also fetch assignment immediately for this stage
                        const roleMap: Record<string, any> = {
                          'reviewer 1': 'reviewer',
                          'reviewer 2': 'reviewer',
                          'translator': 'translator',
                          'arbitrator': 'arbitrator',
                        }
                        const role = roleMap[stage.name.toLowerCase()]
                        if (role) {
                          try {
                            const assignRes = await getJobAssignment(Number(job.id), role)
                            const assignment = (assignRes as any)?.data?.assignment
                            if (assignRes.success && assignment) {
                              setAssignments(prev => ({
                                ...prev,
                                [stage.name]: {
                                  id: assignment.user_id,
                                  name: assignment.display_name,
                                  email: assignment.email,
                                  assignedDate: '',
                                  status: 'assigned'
                                }
                              }))
                            }
                          } catch {}
                        }
                      }}
                      className={`bg-white border border-gray-200 rounded-[12px] p-3 hover:shadow-sm transition-all text-left relative ${
                        isActive 
                          ? "border-green-300 bg-green-50/30 hover:border-green-400" 
                          : "hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-semibold text-gray-900">{stage.name}</div>
                        <div className="flex items-center gap-1">
                          {/* Undo icon - only show for completed stages */}
                          {(() => {
                            const isCompleted = (stage.status || '').toLowerCase() === 'completed'
                            const isSkipped = (stage.status || '').toLowerCase() === 'skipped'
                            
                            if (!isCompleted || isSkipped || stage.name === "AI Processing") {
                              return null
                            }

                            return (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span
                                      role="button"
                                      aria-label="Undo stage submission"
                                      tabIndex={0}
                                      className="h-7 w-7 flex items-center justify-center rounded-md transition-all duration-150 hover:text-orange-600 hover:bg-orange-50 hover:shadow-sm"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setStageToUndo(stage)
                                        setUndoModalOpen(true)
                                      }}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault()
                                          setStageToUndo(stage)
                                          setUndoModalOpen(true)
                                        }
                                      }}
                                    >
                                      <Undo2 className="w-4 h-4 text-gray-600" />
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-white text-gray-900 border border-gray-200">
                                    <p>Undo stage submission</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )
                          })()}
                          
                          {/* Eye icon - show for current stage and completed stages */}
                          {(() => {
                          // Determine if this is the current stage (in-progress or the active assignment stage)
                          const isCurrentStage = (stage.status || '').toLowerCase() === 'in-progress' || activeAssignmentStage === stage.name || currentStage === stage.name
                          const isCompleted = (stage.status || '').toLowerCase() === 'completed'
                          const isSkipped = (stage.status || '').toLowerCase() === 'skipped'
                          
                          // Don't show eye icon for skipped stages
                          if (isSkipped) {
                            return null
                          }
                          
                          // For client role: show eye icon only for completed stages
                          if (user?.role === 'client') {
                            if (!isCompleted || stage.name === "AI Processing") {
                              return null
                            }
                          } else {
                            // For PM/Admin: show eye icon only for stages where previous stage is completed
                            if (!isPreviousStageCompleted(index) || stage.name === "AI Processing") {
                              return null
                            }
                          }

                          return (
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
                          )
                        })()}
                        </div>
                        </div>
                      <div className="mb-2">
                        <div className="flex items-center gap-2 text-xs text-gray-700">
                          <span>Status:</span>
                          <div className="flex items-center gap-2">
                            <StatusIcon status={stage.status || 'pending'} />
                            <span className="text-gray-600 capitalize">
                              {(stage.status || 'pending').replace(/_/g, ' ').replace('-', ' ')}
                              </span>
                          </div>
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
                      {/* Translator inline counts removed per request */}

                      {/* Assignment Status removed per request */}

                      {/* Action Required removed as requested */}

                      {/* Card footer actions */}
                      <div className="mt-4 flex items-center justify-between">
                        {(() => {
                          // Don't show complete button for AI Processing, if stage is completed, skipped, or for client users
                          if (stage.name === 'AI Processing' || (stage.status || '').toLowerCase() === 'completed' || (stage.status || '').toLowerCase() === 'skipped' || user?.role === 'client') {
                            return null
                          }

                          // Determine if this is the current stage (in-progress or the active assignment stage)
                          const isCurrentStage = (stage.status || '').toLowerCase() === 'in-progress' || activeAssignmentStage === stage.name || currentStage === stage.name
                          
                          // For PM/Admin: Enable if previous stage is completed (regardless of current stage status)
                          // For Client: Keep existing logic (disabled for client role)
                          const canSubmit = user?.role === 'client' ? false : isPreviousStageCompleted(index)
                          const baseCls = 'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors border'
                          const enabledCls = 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          const disabledCls = 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'

                          return (
                            <span
                              role="button"
                              tabIndex={canSubmit ? 0 : -1}
                              aria-disabled={!canSubmit}
                              className={`${baseCls} ${canSubmit ? enabledCls : disabledCls}`}
                              title={!canSubmit ? 'Complete button is only available for the current stage' : ''}
                              onClick={(e) => {
                                e.stopPropagation()
                                if (!canSubmit) return
                                handleSubmitStageClick(stage)
                              }}
                              onKeyDown={(e) => {
                                if (!canSubmit) return
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  handleSubmitStageClick(stage)
                                }
                              }}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Complete
                            </span>
                          )
                        })()}

                        {/* Download dropdown - show for all stages, enable only if completed */}
                        {(() => {
                          const isCompleted = (stage.status || '').toLowerCase() === 'completed'
                          const isSkipped = (stage.status || '').toLowerCase() === 'skipped'
                          
                          // Don't show download button for skipped stages
                          if (isSkipped) {
                            return null
                          }
                          
                          const disabledClass = !isCompleted 
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' 
                            : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'

                          return (
                        <DropdownMenu>
                              <DropdownMenuTrigger asChild disabled={!isCompleted}>
                            <span
                              role="button"
                                  tabIndex={isCompleted ? 0 : -1}
                                  aria-disabled={!isCompleted}
                                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors border ${disabledClass}`}
                                  title={!isCompleted ? 'Download available after stage is completed' : ''}
                              onKeyDown={(e) => {
                                    if (!isCompleted) return
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                }
                              }}
                                  onClick={(e) => {
                                    if (!isCompleted) {
                                      e.preventDefault()
                                      e.stopPropagation()
                                      return
                                    }
                                    e.stopPropagation()
                                  }}
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download
                            </span>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              className="text-xs py-1.5 px-2 flex items-center gap-2"
                              onClick={async (e) => {
                                e.stopPropagation()
                                try {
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
                                  // Use appropriate file extension based on content type
                                  const contentType = blob.type
                                  let extension = '.txt' // default
                                  if (contentType.includes('xlsx') || contentType.includes('excel')) {
                                    extension = '.xlsx'
                                  } else if (contentType.includes('xls')) {
                                    extension = '.xls'
                                  } else if (contentType.includes('csv')) {
                                    extension = '.csv'
                                  } else if (contentType.includes('json')) {
                                    extension = '.json'
                                  } else if (contentType.includes('xml')) {
                                    extension = '.xml'
                                  } else if (contentType.includes('pdf')) {
                                    extension = '.pdf'
                                  } else if (contentType.includes('docx')) {
                                    extension = '.docx'
                                  } else if (contentType.includes('doc')) {
                                    extension = '.doc'
                                  }
                                  a.download = `${job.name || 'job'}_${type}${extension}`
                                  document.body.appendChild(a)
                                  a.click()
                                  a.remove()
                                  window.URL.revokeObjectURL(url)
                                } catch (err) {
                                  console.error('File download failed:', err)
                                }
                              }}
                            >
                              <FileDown className="w-3.5 h-3.5" />
                              Download File
                            </DropdownMenuItem>
                            {(() => {
                              const keyMap: Record<string, string> = {
                                'ai processing': 'ai_results',
                                'reviewer 1': 'first_review_results',
                                'translator': 'translator_results',
                                'reviewer 2': 'reviewer2_results',
                                'arbitrator': 'arbitrator_results',
                                'adjudication': 'arbitrator_results',
                              }
                              const resultType = keyMap[stage.name.toLowerCase()] || 'ai_results'
                              
                              return (
                                <DropdownMenuItem
                                  className="text-xs py-1.5 px-2 flex items-center gap-2"
                                  onClick={async (e) => {
                                    e.stopPropagation()
                                    try {
                                      const blob = await downloadScorecard(Number(job.id), resultType as any, token)
                                      const url = window.URL.createObjectURL(blob)
                                      const a = document.createElement('a')
                                      a.href = url
                                      a.download = `${job.name || 'job'}_${resultType}_scorecard.xlsx`
                                      document.body.appendChild(a)
                                      a.click()
                                      a.remove()
                                      window.URL.revokeObjectURL(url)
                                    } catch (err) {
                                      console.error('Scorecard download failed:', err)
                                    }
                                  }}
                                >
                                  <FileSpreadsheet className="w-3.5 h-3.5" />
                                  Download Scorecard
                                </DropdownMenuItem>
                              )
                            })()}
                          </DropdownMenuContent>
                        </DropdownMenu>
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
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedStage(null)} className="h-6 w-6 p-0">
                      ×
                    </Button>
                  </div>

                  {/* Assignment (top-left, above errors/stats) */}
                  {(() => {
                    const roleMap: Record<string, any> = {
                      'reviewer 1': 'reviewer',
                      'reviewer 2': 'reviewer',
                      'translator': 'translator',
                      'arbitrator': 'arbitrator',
                    }
                    const role = roleMap[selectedStage.name.toLowerCase()]
                    if (!role) return null
                    const current = assignments[selectedStage.name]
                    const isLoading = assignmentLoading[selectedStage.name]
                    const hasAssignee = current && current.name
                    return (
                      <div className="mb-4 flex justify-center">
                        <div className="bg-white border border-gray-200 rounded-[12px] p-3 w-full max-w-lg shadow-sm">
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-800">
                              {isLoading ? (
                                <>
                                  <Skeleton className="h-4 w-32 mb-1" />
                                  <Skeleton className="h-3 w-40" />
                                </>
                              ) : hasAssignee ? (
                                <>
                                  <div className="font-semibold">{current.name}</div>
                                  <div className="text-[11px] text-gray-500">{current.email}</div>
                                </>
                              ) : (
                                <div className="text-sm text-gray-500 italic">No assignee</div>
                              )}
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-[11px] bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                              onClick={async () => {
                                setReassignRole(role)
                                setReassignStageName(selectedStage.name)
                                setReassignUserId("")
                                setReassignExpanded(prev => !prev)
                                if (!reassignExpanded) {
                                  try {
                                    setIsUsersLoading(true)
                                    const users = await getUsers()
                                    const opts = Array.isArray((users as any)?.results)
                                      ? (users as any).results.map((u: any) => ({ id: u.id, name: u.name || u.display_name || u.email }))
                                      : Array.isArray((users as any)?.data)
                                        ? (users as any).data.map((u: any) => ({ id: u.id, name: u.name || u.display_name || u.email }))
                                        : []
                                    setUserOptions(opts)
                                  } finally {
                                    setIsUsersLoading(false)
                                  }
                                }
                              }}
                            >
                              {hasAssignee ? 'Reassign' : 'Assign'}
                            </Button>
                          </div>
                          {reassignExpanded && reassignRole && reassignStageName === selectedStage.name && (
                            <div className="mt-3 p-3 rounded-[10px] bg-emerald-50/60 border border-emerald-200">
                              <div className="text-[11px] text-emerald-900 mb-1 font-medium">Select a new assignee</div>
                              <div className="relative">
                                {isUsersLoading ? (
                                    <Skeleton className="h-9 w-full" />
                                ) : (
                                  <select
                                    className="w-full appearance-none border border-emerald-200 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 rounded-md bg-white px-3 py-2 text-sm pr-8 transition"
                                    value={reassignUserId}
                                    onChange={(e) => setReassignUserId(e.target.value)}
                                  >
                                    <option value="" disabled>Choose user</option>
                                    {userOptions.map(u => (
                                      <option key={u.id} value={u.id}>{u.name}</option>
                                    ))}
                                  </select>
                                )}
                                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-emerald-700 text-xs">▾</span>
                              </div>
                              <div className="flex justify-end gap-2 mt-3">
                                <Button variant="outline" size="sm" className="h-7 text-[11px]" onClick={() => setReassignExpanded(false)}>Cancel</Button>
                                <Button
                                  size="sm"
                                  className="h-7 text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                  disabled={!reassignUserId}
                                  onClick={async () => {
                                    if (!reassignRole || !reassignUserId) return
                                    try {
                                      const resp = await updateJobAssignment(Number(job.id), reassignRole, { id: Number(reassignUserId) })
                                      if (resp.success) {
                                        // Refresh current assignment block
                                        const res = await getJobAssignment(Number(job.id), reassignRole)
                                        const assignment = (res as any)?.data?.assignment
                                        if (res.success && assignment) {
                                          const stageName = selectedStage.name
                                          setAssignments((prev) => ({ ...prev, [stageName]: {
                                            id: assignment.user_id,
                                            name: assignment.display_name,
                                            email: assignment.email,
                                            assignedDate: '',
                                            status: 'assigned'
                                          }}))
                                        }
                                        setReassignExpanded(false)
                                        toast.success(`User reassigned successfully!`, {
                                          description: `User has been reassigned to ${reassignRole}.`
                                        })
                                      } else {
                                        toast.error(`Failed to reassign user`, {
                                          description: "Please try again."
                                        })
                                      }
                                    } catch (error) {
                                      toast.error(`Failed to reassign user`, {
                                        description: "Please try again."
                                      })
                                    } finally {}
                                  }}
                                >Assign</Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })()}

                  {/* Stage-specific content */}
                  {selectedStage.name === "AI Processing" && (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Total Segments</div>
                        <div className="text-sm font-bold text-gray-900">{isMetaLoading ? <Skeleton className="h-4 w-8 mx-auto" /> : (fileDetails?.total_segments ?? '—')}</div>
                      </div>
                      <div className="bg-orange-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Flagged</div>
                        <div className="text-sm font-bold text-orange-600">{statsData ? (statsData?.flagged_errors ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Errors</div>
                        <div className="text-sm font-bold text-red-600">{statsData ? (statsData?.error_statistics?.total_flagged_errors ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                    </div>
                  )}

                  {selectedStage.name === "Reviewer 1" && selectedStage.status === 'completed' && (
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Total Reviewed</div>
                        <div className="text-sm font-bold text-gray-900">{statsData ? ((statsData?.action_distribution?.reject ?? 0) + (statsData?.action_distribution?.accept ?? 0) + (statsData?.action_distribution?.edit ?? 0)) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Accepted</div>
                        <div className="text-sm font-bold text-green-600">{statsData ? (statsData?.action_distribution?.accept ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Rejected</div>
                        <div className="text-sm font-bold text-red-600">{statsData ? (statsData?.action_distribution?.reject ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Edited</div>
                        <div className="text-sm font-bold text-blue-600">{statsData ? (statsData?.action_distribution?.edit ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                    </div>
                  )}

                  {selectedStage.name === "Translator" && selectedStage.status === 'completed' && (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Total Reviewed</div>
                        <div className="text-sm font-bold text-gray-900">{statsData ? ((statsData?.action_distribution?.accept ?? 0) + (statsData?.action_distribution?.reject ?? 0)) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Accepted</div>
                        <div className="text-sm font-bold text-green-600">{statsData ? (statsData?.action_distribution?.accept ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Rejected</div>
                        <div className="text-sm font-bold text-red-600">{statsData ? (statsData?.action_distribution?.reject ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                    </div>
                  )}

                  {selectedStage.name === "Reviewer 2" && selectedStage.status === 'completed' && (
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Total Reviewed</div>
                        <div className="text-sm font-bold text-gray-900">{statsData ? ((statsData?.action_distribution?.reject ?? 0) + (statsData?.action_distribution?.accept ?? 0) + (statsData?.action_distribution?.edit ?? 0)) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Accepted</div>
                        <div className="text-sm font-bold text-green-600">{statsData ? (statsData?.action_distribution?.accept ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Rejected</div>
                        <div className="text-sm font-bold text-red-600">{statsData ? (statsData?.action_distribution?.reject ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-center">
                        <div className="text-xs text-gray-600 mb-1">Edited</div>
                        <div className="text-sm font-bold text-blue-600">{statsData ? (statsData?.action_distribution?.edit ?? 0) : <Skeleton className="h-4 w-6 mx-auto" />}</div>
                      </div>
                    </div>
                  )}

                  

                  {/* Global View Details for any selected stage when stats are available */}
                  {statsData && (selectedStage.status === 'completed') && (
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
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Modified Vendor Assignment - Now handles all assignments */}
            {activeAssignmentStage && activeAssignmentStage !== 'Translator' && activeAssignmentStage !== 'Reviewer 2' && (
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
                    <div className="text-xs text-gray-600 mb-1">Flagged Errors</div>
                    <div className="text-xl font-bold text-orange-600">{statsData?.flagged_errors ?? 0}</div>
                  </div>
              <div className="text-center p-3 bg-red-50 rounded">
                    <div className="text-xs text-gray-600 mb-1">Total Errors</div>
                    <div className="text-xl font-bold text-red-600">{statsData?.error_statistics?.total_flagged_errors ?? 0}</div>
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
                    <div className="text-xs text-gray-600 mb-1">Flagged</div>
                    <div className="text-xl font-bold text-orange-600">{statsData?.flagged_errors ?? 0}</div>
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
                      {/* <Badge className={`text-xs h-4 px-2 ${getSeverityColor(error.severity)}`}>{error.severity}</Badge> */}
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

      {/* Reassign Dialog (simple user id input for now) */}
      <Dialog open={reassignOpen} onOpenChange={setReassignOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Reassign {reassignRole || ''}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="text-xs text-gray-600">Enter User ID to assign:</div>
            <input
              value={reassignUserId}
              onChange={(e) => setReassignUserId(e.target.value)}
              placeholder="User ID"
              className="w-full border rounded px-2 py-1 text-sm"
              type="number"
              min={1}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setReassignOpen(false)}>Cancel</Button>
              <Button
                size="sm"
                className="h-7 text-xs"
                disabled={!reassignRole || !reassignUserId}
                onClick={async () => {
                  if (!reassignRole || !reassignUserId) return
                  try {
                    const resp = await updateJobAssignment(Number(job.id), reassignRole, { id: Number(reassignUserId) })
                    if (resp.success) {
                      // Refresh current assignment block
                      const res = await getJobAssignment(Number(job.id), reassignRole)
                      if (res.success && res.data?.assignment) {
                        const stageName = reassignStageName || selectedStage?.name || ''
                        if (stageName) {
                          setAssignments((prev) => ({ ...prev, [stageName]: {
                            id: res.data!.assignment!.user_id,
                            name: res.data!.assignment!.display_name,
                            email: res.data!.assignment!.email,
                            assignedDate: '',
                            status: 'assigned'
                          }}))
                        }
                      }
                      toast.success(`User reassigned successfully!`, {
                        description: `User has been reassigned to ${reassignRole}.`
                      })
                    } else {
                      toast.error(`Failed to reassign user`, {
                        description: "Please try again."
                      })
                    }
                  } catch (error) {
                    toast.error(`Failed to reassign user`, {
                      description: "Please try again."
                    })
                  } finally {
                    setReassignOpen(false)
                  }
                }}
              >Assign</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Undo Confirmation Modal */}
      <Dialog open={undoModalOpen} onOpenChange={setUndoModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-gray-900">Undo Stage Submission</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to undo the submission for <strong>{stageToUndo?.name}</strong>? 
              This will revert the stage back to its previous state.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setUndoModalOpen(false)
                setStageToUndo(null)
              }}
              className="px-4"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUndoConfirm}
              disabled={isUndoingStage}
              className="px-4 bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUndoingStage ? (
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

      {/* Submit Stage Confirmation Modal */}
      <SubmitStageConfirmationModal
        isOpen={submitModalOpen}
        onClose={() => {
          setSubmitModalOpen(false)
          setStageToSubmit(null)
        }}
        onConfirm={handleSubmitStageConfirm}
        stageName={stageToSubmit?.name || ''}
        isSubmitting={isSubmittingStage}
      />

      <StagePopup stage={selectedStage} isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </div>
  )
}
