"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, FileText, Globe } from "lucide-react"
import { StatusBadge } from "./status-badge"
import { ProgressBar } from "./progress-bar"
import { StagePipeline } from "./stage-pipeline"
import { StagePopup } from "./stage-popup"
import Link from "next/link"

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

interface Job {
  id: string
  name: string
  language: string
  stages: StageData[]
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
  progress: number
}

interface JobsTableProps {
  jobs: Job[]
  // onJobClick: (job: Job) => void
}

export function JobsTable({ jobs }: JobsTableProps) {
  const [selectedStage, setSelectedStage] = useState<StageData | null>(null)
  const [isPopupOpen, setIsPopupOpen] = useState(false)

  const handleStageClick = (stage: StageData) => {
    setSelectedStage(stage)
    setIsPopupOpen(true)
  }

  return (
    <>
      <Card className="rounded-lg">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Job Name</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Language</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Stages</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Status</th>
                  <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Progress</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                        {/* <button
                          onClick={() => onJobClick(job)}
                          className="text-[#35b083] text-sm hover:underline text-left"
                        >
                          {job.name}
                        </button> */}
                        <Link href={`/jobs/${job.id}`} className="text-[#35b083] text-sm hover:underline text-left">
                          {job.name}
                        </Link>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="text-gray-900 text-sm">{job.language}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <StagePipeline stages={job.stages} onStageClick={handleStageClick} />
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <ProgressBar progress={job.progress} className="w-12" />
                        <span className="text-xs text-gray-600 w-8">{job.progress}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <Button variant="ghost" size="icon" className="h-5 w-5 rounded-md">
                        <MoreHorizontal className="w-3 h-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <StagePopup stage={selectedStage} isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </>
  )
}
