"use client"

import { useState } from "react"
import { CheckCircle, Clock, AlertCircle, Circle, Brain, UserCheck, Languages, UserCheck2, Gavel } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface StageData {
  name: string
  status: "completed" | "in-progress" | "pending" | "failed"
  totalTasks: number
  completedTasks: number
  agents: Array<{
    name: string
    completed: number
    total: number
  }>
}

interface CompactStagePipelineProps {
  stages: StageData[]
  onStageClick?: (stage: StageData) => void
}

// Define the 5 fixed stages in order with their specific icons and colors
const FIXED_STAGES = [
  { name: 'AI Processing', key: 'ai-processing', icon: Brain, color: 'bg-blue-500', bgColor: 'bg-blue-50', textColor: 'text-blue-700' },
  { name: 'Reviewer 1', key: 'reviewer-1', icon: UserCheck, color: 'bg-purple-500', bgColor: 'bg-purple-50', textColor: 'text-purple-700' },
  { name: 'Translator', key: 'translator', icon: Languages, color: 'bg-green-500', bgColor: 'bg-green-50', textColor: 'text-green-700' },
  { name: 'Reviewer 2', key: 'reviewer-2', icon: UserCheck2, color: 'bg-orange-500', bgColor: 'bg-orange-50', textColor: 'text-orange-700' },
  { name: 'Arbitrator', key: 'arbitrator', icon: Gavel, color: 'bg-red-500', bgColor: 'bg-red-50', textColor: 'text-red-700' }
]

export function CompactStagePipeline({ stages, onStageClick }: CompactStagePipelineProps) {
  const getStageStatus = (stageName: string) => {
    const stage = stages.find(s => s.name === stageName)
    return stage?.status || 'pending'
  }

  const getStageIcon = (status: string, StageIcon: any, stageColors: any) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-3 h-3 text-gray-600" />
      case "in-progress":
        return <Clock className="w-3 h-3 text-gray-600" />
      case "failed":
        return <AlertCircle className="w-3 h-3 text-gray-600" />
      default:
        return <StageIcon className="w-3 h-3 text-gray-600" />
    }
  }

  const getStageColor = (status: string, stageColors: any) => {
    switch (status) {
      case "completed":
        return `${stageColors.bgColor} border-${stageColors.color.replace('bg-', '')}`
      case "in-progress":
        return `${stageColors.bgColor} border-${stageColors.color.replace('bg-', '')}`
      case "failed":
        return "bg-red-100 border-red-200"
      default:
        return `${stageColors.bgColor} border-gray-200`
    }
  }

  return (
    <TooltipProvider>
      <div className="flex items-center gap-1">
        {FIXED_STAGES.map((fixedStage, index) => {
          const status = getStageStatus(fixedStage.name)
          const stage = stages.find(s => s.name === fixedStage.name)
          const StageIcon = fixedStage.icon
          
          return (
            <div key={fixedStage.key} className="flex items-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className={`flex items-center justify-center w-6 h-6 rounded-full border transition-all hover:scale-110 ${getStageColor(status, fixedStage)} ${
                      onStageClick ? 'cursor-pointer' : 'cursor-default'
                    }`}
                    onClick={() => stage && onStageClick?.(stage)}
                    disabled={!onStageClick}
                  >
                    {getStageIcon(status, StageIcon, fixedStage)}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs">
                  <div className="space-y-1">
                    <div className="font-medium">{fixedStage.name}</div>
                    {stage && (
                      <>
                        <div className="text-xs text-gray-500">
                          Tasks: {stage.completedTasks}/{stage.totalTasks}
                        </div>
                        {stage.agents.length > 0 && (
                          <div className="text-xs text-gray-500">
                            Agents: {stage.agents.map(agent => 
                              `${agent.name} (${agent.completed}/${agent.total})`
                            ).join(', ')}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>

              {/* Pipeline connector */}
              {index < FIXED_STAGES.length - 1 && (
                <div className="w-2 h-px bg-gray-300 mx-1"></div>
              )}
            </div>
          )
        })}
      </div>
    </TooltipProvider>
  )
} 