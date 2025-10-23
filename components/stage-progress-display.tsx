"use client"

import React, { useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { 
  Brain, 
  UserCheck, 
  Languages, 
  UserCheck2, 
  Gavel,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react"

interface Stage {
  name: string
  status: 'completed' | 'in-progress' | 'pending' | 'failed'
  totalTasks: number
  completedTasks: number
}

interface Job {
  id: string
  name: string
  language: string
  stages: Stage[]
  status: string
  progress: number
}

interface StageProgressDisplayProps {
  jobs: Job[]
  isLoading?: boolean
}

const STAGES = [
  { name: 'AI Processing', icon: Brain, color: 'bg-blue-500', bgColor: 'bg-blue-50', textColor: 'text-blue-700' },
  { name: 'Reviewer 1', icon: UserCheck, color: 'bg-purple-500', bgColor: 'bg-purple-50', textColor: 'text-purple-700' },
  { name: 'Translator', icon: Languages, color: 'bg-green-500', bgColor: 'bg-green-50', textColor: 'text-green-700' },
  { name: 'Reviewer 2', icon: UserCheck2, color: 'bg-orange-500', bgColor: 'bg-orange-50', textColor: 'text-orange-700' },
  { name: 'Arbitrator', icon: Gavel, color: 'bg-red-500', bgColor: 'bg-red-50', textColor: 'text-red-700' }
]

export function StageProgressDisplay({ jobs, isLoading = false }: StageProgressDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const calculateStageStats = () => {
    return STAGES.map(stage => {
      const jobsInStage = jobs.filter(job => {
        const jobStage = job.stages.find(s => s.name === stage.name)
        return jobStage && jobStage.status === 'in-progress'
      })

      const completedJobs = jobs.filter(job => {
        const jobStage = job.stages.find(s => s.name === stage.name)
        return jobStage && jobStage.status === 'completed'
      })

      const totalJobsInStage = jobsInStage.length + completedJobs.length
      const completedJobsInStage = completedJobs.length

      return {
        ...stage,
        jobsInStage: jobsInStage.length,
        completedJobs: completedJobsInStage,
        totalJobs: totalJobsInStage,
        percentage: totalJobsInStage > 0 ? Math.round((completedJobsInStage / totalJobsInStage) * 100) : 0
      }
    })
  }

  const getCurrentStage = (job: Job) => {
    const inProgressStage = job.stages.find(stage => stage.status === 'in-progress')
    if (inProgressStage) {
      return inProgressStage.name
    }
    
    const completedStages = job.stages.filter(stage => stage.status === 'completed')
    if (completedStages.length > 0) {
      const lastCompletedStage = completedStages[completedStages.length - 1]
      return lastCompletedStage.name
    }
    
    return job.stages[0]?.name || 'Unknown'
  }

  const getStageStatus = (job: Job, stageName: string) => {
    const stage = job.stages.find(s => s.name === stageName)
    if (!stage) return 'pending'
    return stage.status
  }

  const getStageIcon = (status: string, StageIcon: any) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-gray-600" />
      case 'in-progress':
        return <Clock className="w-4 h-4 text-gray-600" />
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-gray-600" />
      default:
        return <StageIcon className="w-4 h-4 text-gray-600" />
    }
  }

  const getStageColor = (status: string, stageColors: any, isCurrentStage: boolean) => {
    if (isCurrentStage) {
      return `${stageColors.bgColor} border-${stageColors.color.replace('bg-', '')}-300 shadow-sm`
    }
    
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-300'
      case 'in-progress':
        return `${stageColors.bgColor} border-${stageColors.color.replace('bg-', '')}-200`
      case 'failed':
        return 'bg-red-100 border-red-300'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const stageStats = calculateStageStats()
  const totalJobs = jobs.length
  const overallProgress = totalJobs > 0 ? Math.round((jobs.filter(job => job.status === 'completed').length / totalJobs) * 100) : 0

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-full rounded-full" />
          <div className="grid grid-cols-5 gap-2">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        </div>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card className={isExpanded ? "p-6" : "pt-4 pb-3 px-4"}>
        <div className={isExpanded ? "space-y-5" : "space-y-2"}>
          {/* Header with Collapse/Expand */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Overall Progress</h3>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="px-3 py-1 text-sm font-medium">
                {overallProgress}% Complete
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="h-8 w-8 p-0 hover:bg-gray-100"
              >
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-gray-600" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-600" />
                )}
              </Button>
            </div>
          </div>

          {/* Collapsible Content */}
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
            isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'
          }`}>
            {/* Main Progress Bar */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Overall Completion</span>
                <span className="font-medium text-gray-900">{overallProgress}%</span>
              </div>
              <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 transition-all duration-500 ease-out"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>

            {/* Stage Breakdown Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-gray-700">Job Stage Breakdown</h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Job Name</th>
                      {STAGES.map((stage) => (
                        <th key={stage.name} className="text-center py-3 px-2 text-sm font-medium text-gray-700">
                          {stage.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => {
                      const currentStage = getCurrentStage(job)
                      return (
                        <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-[#35b083] rounded-full"></div>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                                    {job.name}
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent side="top" align="start" className="max-w-[300px] z-50">
                                  <div className="text-xs">
                                    <div className="font-medium break-words">{job.name}</div>
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </td>
                          {STAGES.map((stage, index) => {
                            const stageStatus = getStageStatus(job, stage.name)
                            const isCurrentStage = stage.name === currentStage
                            const isCompleted = stageStatus === 'completed'
                            const isInProgress = stageStatus === 'in-progress'
                            
                            return (
                              <td key={stage.name} className="py-3 px-2 text-center relative">
                                {/* Progress Line - Before the stage */}
                                {index > 0 && (
                                  <div className="absolute top-1/2 left-0 transform -translate-y-1/2 w-full h-0.5 -z-10">
                                    <div className={`h-full transition-all duration-300 ${
                                      isCompleted 
                                        ? 'bg-green-400' 
                                        : 'bg-gray-200'
                                    }`} />
                                  </div>
                                )}
                                
                                {/* Progress Line - After the stage */}
                                {index < STAGES.length - 1 && (
                                  <div className="absolute top-1/2 right-0 transform -translate-y-1/2 w-full h-0.5 -z-10">
                                    <div className={`h-full transition-all duration-300 ${
                                      isCompleted 
                                        ? 'bg-green-400' 
                                        : 'bg-gray-200'
                                    }`} />
                                  </div>
                                )}
                                
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-200 relative z-10 ${
                                      getStageColor(stageStatus, stage, isCurrentStage)
                                    }`}>
                                      {getStageIcon(stageStatus, stage.icon)}
                                      
                                      {/* Progress indicator for current stage */}
                                      {isCurrentStage && isInProgress && (
                                        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
                                      )}
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <div className="text-xs">
                                      <div className="font-medium">{stage.name}</div>
                                      <div className="text-gray-500">
                                        {stageStatus === 'completed' && 'Completed'}
                                        {stageStatus === 'in-progress' && 'In Progress'}
                                        {stageStatus === 'failed' && 'Failed'}
                                        {stageStatus === 'pending' && 'Pending'}
                                      </div>
                                      {isCurrentStage && (
                                        <div className="text-blue-600 font-medium">Current Stage</div>
                                      )}
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              
              {jobs.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">No jobs found in this project</p>
                </div>
              )}
            </div>

            {/* Stage Summary - Only show if there are active jobs */}
            {stageStats.some(stage => stage.jobsInStage > 0) && (
              <div className="grid grid-cols-5 gap-4 pt-4 border-t border-gray-100">
                {stageStats.map((stage) => (
                  <div key={stage.name} className="text-center">
                    {stage.jobsInStage > 0 && (
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${stage.bgColor} ${stage.textColor}`}>
                        <stage.icon className="w-3 h-3" />
                        {stage.jobsInStage}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </TooltipProvider>
  )
} 