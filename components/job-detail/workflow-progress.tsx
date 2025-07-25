"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SegmentedProgressBar } from "../segmented-progress-bar"
import { Activity, Bot, Users, Eye, AlertTriangle, Info } from "lucide-react"

interface ErrorBreakdown {
  severity: "critical" | "major" | "minor" | "suggestion"
  category: string
  count: number
}

interface AIProcessingStats {
  totalSegments: number
  evaluatedSegments: number
  flaggedSegments: number
  totalErrors: number
  errorBreakdown: ErrorBreakdown[]
  status: "completed" | "in-progress" | "pending"
}

interface ReviewerStats {
  errorsGiven: number
  acceptedErrors: number
  rejectedErrors: number
  editedErrors: number
  status: "completed" | "in-progress" | "pending"
}

interface TranslatorStats {
  errorsGiven: number
  acceptedErrors: number
  rejectedErrors: number
  status: "completed" | "in-progress" | "pending"
}

interface AdjudicationStats {
  errorsGiven: number
  preferencesApplied: number
  status: "completed" | "in-progress" | "pending"
}

interface WorkflowProgressProps {
  aiProcessing: AIProcessingStats
  reviewer1: ReviewerStats
  translator: TranslatorStats
  reviewer2: ReviewerStats
  adjudication: AdjudicationStats
}

export function WorkflowProgress({
  aiProcessing,
  reviewer1,
  translator,
  reviewer2,
  adjudication,
}: WorkflowProgressProps) {
  const [selectedStage, setSelectedStage] = useState<string | null>(null)
  const [showErrorBreakdown, setShowErrorBreakdown] = useState(false)

  const stages = [
    {
      name: "AI Processing",
      progress: (aiProcessing.evaluatedSegments / aiProcessing.totalSegments) * 100,
      color: "bg-blue-500",
      status: aiProcessing.status,
      icon: Bot,
      stats: aiProcessing,
    },
    {
      name: "Reviewer 1",
      progress:
        reviewer1.errorsGiven > 0
          ? ((reviewer1.acceptedErrors + reviewer1.rejectedErrors + reviewer1.editedErrors) / reviewer1.errorsGiven) *
            100
          : 0,
      color: "bg-purple-500",
      status: reviewer1.status,
      icon: Users,
      stats: reviewer1,
    },
    {
      name: "Translator",
      progress:
        translator.errorsGiven > 0
          ? ((translator.acceptedErrors + translator.rejectedErrors) / translator.errorsGiven) * 100
          : 0,
      color: "bg-orange-500",
      status: translator.status,
      icon: Users,
      stats: translator,
    },
    {
      name: "Reviewer 2",
      progress:
        reviewer2.errorsGiven > 0
          ? ((reviewer2.acceptedErrors + reviewer2.rejectedErrors + reviewer2.editedErrors) / reviewer2.errorsGiven) *
            100
          : 0,
      color: "bg-yellow-500",
      status: reviewer2.status,
      icon: Users,
      stats: reviewer2,
    },
    {
      name: "Adjudication",
      progress: adjudication.errorsGiven > 0 ? (adjudication.preferencesApplied / adjudication.errorsGiven) * 100 : 0,
      color: "bg-green-500",
      status: adjudication.status,
      icon: Eye,
      stats: adjudication,
    },
  ]

  const overallProgress = stages.reduce((acc, stage) => acc + stage.progress, 0) / stages.length

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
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

  const renderStageStats = (stage: any, index: number) => {
    const stats = stage.stats

    switch (stage.name) {
      case "AI Processing":
        return (
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500">Total Segments:</span>
                <div className="font-semibold">{stats.totalSegments}</div>
              </div>
              <div>
                <span className="text-gray-500">Evaluated:</span>
                <div className="font-semibold">{stats.evaluatedSegments}</div>
              </div>
              <div>
                <span className="text-gray-500">Flagged:</span>
                <div className="font-semibold text-orange-600">{stats.flaggedSegments}</div>
              </div>
              <div>
                <span className="text-gray-500">Total Errors:</span>
                <div className="font-semibold text-red-600">{stats.totalErrors}</div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${stage.color}`}
                style={{ width: `${stage.progress}%` }}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full h-6 text-xs bg-transparent"
              onClick={() => setShowErrorBreakdown(true)}
            >
              <AlertTriangle className="w-3 h-3 mr-1" />
              Error Breakdown
            </Button>
          </CardContent>
        )

      case "Reviewer 1":
      case "Reviewer 2":
        return (
          <CardContent className="space-y-3">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{stats.errorsGiven}</div>
              <div className="text-xs text-gray-500">errors given</div>
            </div>
            <div className="grid grid-cols-3 gap-1 text-xs">
              <div className="text-center">
                <div className="font-semibold text-green-600">{stats.acceptedErrors}</div>
                <div className="text-gray-500">Accepted</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-red-600">{stats.rejectedErrors}</div>
                <div className="text-gray-500">Rejected</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-blue-600">{stats.editedErrors}</div>
                <div className="text-gray-500">Edited</div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${stage.color}`}
                style={{ width: `${stage.progress}%` }}
              />
            </div>
          </CardContent>
        )

      case "Translator":
        return (
          <CardContent className="space-y-3">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{stats.errorsGiven}</div>
              <div className="text-xs text-gray-500">errors given</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center">
                <div className="font-semibold text-green-600">{stats.acceptedErrors}</div>
                <div className="text-gray-500">Accepted</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-red-600">{stats.rejectedErrors}</div>
                <div className="text-gray-500">Rejected</div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${stage.color}`}
                style={{ width: `${stage.progress}%` }}
              />
            </div>
          </CardContent>
        )

      case "Adjudication":
        return (
          <CardContent className="space-y-3">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{stats.errorsGiven}</div>
              <div className="text-xs text-gray-500">errors given</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{stats.preferencesApplied}</div>
              <div className="text-xs text-gray-500">preferences applied</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${stage.color}`}
                style={{ width: `${stage.progress}%` }}
              />
            </div>
          </CardContent>
        )

      default:
        return null
    }
  }

  return (
    <>
      <Card className="rounded-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Workflow Progress
            </CardTitle>
            <div className="text-sm font-medium text-gray-900">{Math.round(overallProgress)}% Complete</div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Overall Progress Bar */}
          <div>
            <div className="flex justify-between text-xs text-gray-600 mb-2">
              <span>Overall Progress</span>
              <span>{Math.round(overallProgress)}%</span>
            </div>
            <SegmentedProgressBar stages={stages} />
          </div>

          {/* Stage Details */}
          <div className="grid grid-cols-5 gap-3">
            {stages.map((stage, index) => {
              const Icon = stage.icon
              const isReviewer = stage.name.includes("Reviewer")
              const displayName = isReviewer ? stage.name : stage.name

              return (
                <Card key={`${stage.name}-${index}`} className="border rounded-lg">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="w-3 h-3 text-gray-400" />
                        <span className="text-xs font-medium text-gray-900">{displayName}</span>
                      </div>
                      <Badge className={`text-xs h-4 px-2 rounded-md ${getStatusColor(stage.status)}`}>
                        {stage.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  {renderStageStats(stage, index)}
                </Card>
              )
            })}
          </div>

          {/* Stage Flow Indicator */}
          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>AI</span>
            </div>
            <div className="flex-1 h-px bg-gray-300 mx-1"></div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Rev1</span>
            </div>
            <div className="flex-1 h-px bg-gray-300 mx-1"></div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>Trans</span>
            </div>
            <div className="flex-1 h-px bg-gray-300 mx-1"></div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span>Rev2</span>
            </div>
            <div className="flex-1 h-px bg-gray-300 mx-1"></div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Adj</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Breakdown Dialog */}
      <Dialog open={showErrorBreakdown} onOpenChange={setShowErrorBreakdown}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              AI Processing - Error Breakdown
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Total Errors:</span>
                <div className="text-lg font-bold text-red-600">{aiProcessing.totalErrors}</div>
              </div>
              <div>
                <span className="text-gray-500">Flagged Segments:</span>
                <div className="text-lg font-bold text-orange-600">{aiProcessing.flaggedSegments}</div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3">Error Categories & Severities</h4>
              <div className="space-y-2">
                {aiProcessing.errorBreakdown.map((error, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded-lg">
                    <div>
                      <div className="text-sm font-medium">{error.category}</div>
                      <Badge className={`text-xs h-4 px-2 rounded-md ${getSeverityColor(error.severity)}`}>
                        {error.severity}
                      </Badge>
                    </div>
                    <div className="text-lg font-bold text-gray-900">{error.count}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              <Info className="w-3 h-3 inline mr-1" />
              Error breakdown shows the distribution of issues found during AI processing phase.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
