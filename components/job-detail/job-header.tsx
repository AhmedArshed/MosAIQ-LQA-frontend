"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, Settings, Share2, Archive } from "lucide-react"
import { StatusBadge } from "../status-badge"

interface JobHeaderProps {
  job: {
    id: string
    name: string
    status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
    language: string
    createdBy: string
    createdOn: string
    dueDate: string
  }
  onBack: () => void
}

export function JobHeader({ job, onBack }: JobHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <span>Translation Projects</span>
              <span>›</span>
              <span className="text-gray-900 font-medium">Job Details</span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-base font-semibold text-gray-900">{job.name}</h1>
              <StatusBadge status={job.status} />
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-600 mt-1">
              <span>ID: {job.id}</span>
              <span>Created by {job.createdBy}</span>
              <span>Due: {job.dueDate}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Share2 className="w-3 h-3 mr-1" />
            Share
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Archive className="w-3 h-3 mr-1" />
            Archive
          </Button>
          <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Settings className="w-3 h-3 mr-1" />
            Settings
          </Button>
        </div>
      </div>
    </div>
  )
}
