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
  const [selectedStage, setSelectedStage] = useState<any>(null)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [showErrorBreakdown, setShowErrorBreakdown] = useState(false)
  const [assignments, setAssignments] = useState<{ [key: string]: any }>({})
  const [activeAssignmentStage, setActiveAssignmentStage] = useState<string>("")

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

  const overallProgress = stages.reduce((acc, stage) => acc + stage.progress, 0) / stages.length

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

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      {/* <AppSidebar currentPage="jobs" showBackButton={true} backButtonText="Back to Jobs" onBack={onBack} /> */}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <JobHeader job={jobDetails} onBack={onBack} />

        <main className="flex-1 p-4 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-4">
            {/* Compact Overview Cards */}
            <div className="grid grid-cols-4 gap-3">
              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-500" />
                  <div>
                    <div className="text-lg font-bold text-gray-900">EN → FR</div>
                    <div className="text-xs text-gray-500">Language Pair</div>
                  </div>
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-green-500" />
                  <div>
                    <div className="text-lg font-bold text-gray-900">12.4K</div>
                    <div className="text-xs text-gray-500">Words</div>
                  </div>
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-orange-500" />
                  <div>
                    <Badge className="bg-orange-100 text-orange-800 text-xs h-4 px-2">High</Badge>
                    <div className="text-xs text-gray-500 mt-1">Priority</div>
                  </div>
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-red-500" />
                  <div>
                    <div className="text-lg font-bold text-gray-900">Dec 15</div>
                    <div className="text-xs text-gray-500">Due Date</div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Workflow Progress - Sequential Design */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-gray-700" />
                  <h2 className="text-base font-semibold text-gray-900">Workflow Progress</h2>
                </div>
                <div className="text-lg font-bold text-gray-900">{Math.round(overallProgress)}%</div>
              </div>

              {/* Stage Progress Cards */}
              <div className="grid grid-cols-5 gap-3 mb-4">
                {stages.map((stage, index) => {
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
                      onClick={() => handleStageClick(stage)}
                      className={`bg-white border rounded-lg p-3 hover:shadow-sm transition-all text-left relative ${
                        isActive 
                          ? "border-[#35b083] bg-[#35b083]/5 hover:border-[#35b083]" 
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {/* Top-right View (eye) button - hidden only for AI Processing */}
                      {stage.name !== "AI Processing" && (
                        <div className="absolute top-2 right-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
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
                          >
                            <Eye className="w-4 h-4 text-gray-600" />
                          </Button>
                        </div>
                      )}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1">
                          <Icon className="w-3 h-3 text-gray-400" />
                          {hasIssues && <AlertTriangle className="w-3 h-3 text-orange-500" />}
                          {needsAction && <Bell className="w-3 h-3 text-red-500 animate-pulse" />}
                        </div>
                        <Badge className={`text-xs h-4 px-2 ${getStatusColor(stage.status)}`}>
                          {stage.status === "completed" ? "" : stage.status === "in-progress" ? "..." : "○"}
                        </Badge>
                      </div>

                      <div className="text-xs font-medium text-gray-900 mb-2 uppercase tracking-wide">
                        {stage.name === "AI Processing"
                          ? "AI PROCESSING"
                          : stage.name === "Reviewer 1"
                            ? "REVIEWER 1"
                            : stage.name === "Translator"
                              ? "TRANSLATOR"
                              : stage.name === "Reviewer 2"
                                ? "REVIEWER 2"
                                : "ARBITRATOR"}
                      </div>

                      {/* Assignment Status */}
                      {isAssigned && (
                        <div className="text-xs text-green-600 mb-1 font-medium">Assigned to {isAssigned.name}</div>
                      )}

                      {needsAction && <div className="text-xs text-red-600 mb-1 font-medium">Action Required</div>}

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${
                              stage.status === "completed"
                                ? "bg-green-500"
                                : stage.status === "in-progress"
                                  ? "bg-blue-500"
                                  : "bg-gray-300"
                            }`}
                            style={{ width: `${stage.progress}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 text-center">{stage.progress}%</div>
                      </div>

                      {/* Bottom-center Download Results button */}
                      <div className="mt-3 flex justify-center">
                        <Button
                          variant="default"
                          size="sm"
                          disabled
                          className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white shadow-sm border border-[#1d4ed8] disabled:opacity-60 disabled:cursor-not-allowed"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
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
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-gray-900">1,250</div>
                        <div className="text-xs text-gray-600">Total Segments</div>
                      </div>
                      <div className="bg-orange-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-orange-600">89</div>
                        <div className="text-xs text-gray-600">Flagged</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-red-600">156</div>
                        <div className="text-xs text-gray-600">Errors</div>
                      </div>
                      <div className="flex items-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowErrorBreakdown(true)}
                          className="h-6 text-xs w-full"
                        >
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedStage.name === "Reviewer 1" && (
                    <div className="grid grid-cols-4 gap-3">
                      <div className="bg-gray-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-gray-900">156</div>
                        <div className="text-xs text-gray-600">Errors Given</div>
                      </div>
                      <div className="bg-green-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-green-600">156</div>
                        <div className="text-xs text-gray-600">Accepted</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-red-600">0</div>
                        <div className="text-xs text-gray-600">Rejected</div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-center">
                        <div className="text-sm font-bold text-blue-600">0</div>
                        <div className="text-xs text-gray-600">Edited</div>
                      </div>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              AI Processing - Error Breakdown
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-red-50 rounded">
                <div className="text-xl font-bold text-red-600">{workflowData.aiProcessing.totalErrors}</div>
                <div className="text-xs text-gray-600">Total Errors</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded">
                <div className="text-xl font-bold text-orange-600">{workflowData.aiProcessing.flaggedSegments}</div>
                <div className="text-xs text-gray-600">Flagged Segments</div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-3">Error Distribution</h4>
              <div className="space-y-2">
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

            <div className="bg-blue-50 p-3 rounded">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-xs text-blue-800">
                  <p className="font-medium mb-1">Analysis Summary</p>
                  <p>
                    AI processing found {workflowData.aiProcessing.totalErrors} errors across{" "}
                    {workflowData.aiProcessing.flaggedSegments} segments. Focus on{" "}
                    {workflowData.aiProcessing.errorBreakdown[0].count} critical grammar issues.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <StagePopup stage={selectedStage} isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </div>
  )
}
