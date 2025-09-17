"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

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
            {/* Breadcrumbs removed per request */}
            <div className="flex items-center gap-3">
              <h1 className="text-base font-semibold text-gray-900">{job.name}</h1>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
