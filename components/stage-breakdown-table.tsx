"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { 
  Brain, 
  UserCheck, 
  Languages, 
  UserCheck2, 
  Gavel,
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
  sourceLanguage: string
  targetLanguage: string
  language: string
  stages: Stage[]
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
  progress: number
}

interface StageBreakdownTableProps {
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

export function StageBreakdownTable({ jobs, isLoading = false }: StageBreakdownTableProps) {
  const getCurrentStage = (job: Job) => {
    // Find the first stage that is in-progress or the last completed stage
    const inProgressStage = job.stages.find(stage => stage.status === 'in-progress')
    if (inProgressStage) {
      return inProgressStage.name
    }
    
    // If no in-progress stage, find the last completed stage
    const completedStages = job.stages.filter(stage => stage.status === 'completed')
    if (completedStages.length > 0) {
      const lastCompletedStage = completedStages[completedStages.length - 1]
      return lastCompletedStage.name
    }
    
    // If no completed stages, return the first stage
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
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'in-progress':
        return <Clock className="w-4 h-4 text-blue-600" />
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return <StageIcon className="w-4 h-4 text-gray-400" />
    }
  }

  const getStageColor = (status: string, stageColors: any) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-200'
      case 'in-progress':
        return `${stageColors.bgColor} border-${stageColors.color.replace('bg-', '')}-200`
      case 'failed':
        return 'bg-red-100 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  if (isLoading) {
    return (
      <Card className="rounded-lg shadow-sm border-0 bg-white">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900">Stage Breakdown per Job</CardTitle>
          <p className="text-sm text-gray-600">Current stage for each job in the project</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-6 gap-4">
              <Skeleton className="h-4 w-24" />
              {[...Array(5)].map((_, index) => (
                <Skeleton key={index} className="h-4 w-20" />
              ))}
            </div>
            {[...Array(3)].map((_, index) => (
              <div key={index} className="grid grid-cols-6 gap-4">
                <Skeleton className="h-8 w-32" />
                {[...Array(5)].map((_, stageIndex) => (
                  <Skeleton key={stageIndex} className="h-8 w-16 rounded-full" />
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card className="rounded-lg shadow-sm border-0 bg-white">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900">Stage Breakdown per Job</CardTitle>
          <p className="text-sm text-gray-600">Current stage for each job in the project</p>
        </CardHeader>
        <CardContent>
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
                        const isActive = stageStatus === 'in-progress' || stageStatus === 'completed'
                        const isCompleted = stageStatus === 'completed'
                        const isInProgress = stageStatus === 'in-progress'
                        
                        return (
                          <td key={stage.name} className="py-3 px-2 text-center relative">
                            {/* Progress Line - Before the stage */}
                            {index > 0 && (
                              <div className="absolute top-1/2 left-0 transform -translate-y-1/2 w-full h-0.5 -z-10">
                                <div className={`h-full transition-all duration-300 ${
                                  isCompleted || isInProgress 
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
                                  isCurrentStage 
                                    ? getStageColor(stageStatus, stage)
                                    : isActive
                                    ? 'bg-gray-100 border-gray-300'
                                    : 'bg-gray-50 border-gray-200'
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
        </CardContent>
      </Card>
    </TooltipProvider>
  )
} 