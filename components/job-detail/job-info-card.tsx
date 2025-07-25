"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Globe, User, Calendar, Clock, Target } from "lucide-react"

interface JobInfoCardProps {
  job: {
    name: string
    sourceLanguage: string
    targetLanguage: string
    createdBy: string
    createdOn: string
    dueDate: string
    wordCount: number
    fileType: string
    priority: "low" | "medium" | "high" | "urgent"
  }
}

export function JobInfoCard({ job }: JobInfoCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Job Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">Languages</span>
            </div>
            <div className="text-sm text-gray-900">
              {job.sourceLanguage} → {job.targetLanguage}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">Priority</span>
            </div>
            <Badge className={`text-xs h-5 capitalize ${getPriorityColor(job.priority)}`}>{job.priority}</Badge>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <User className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">Created By</span>
            </div>
            <div className="text-sm text-gray-900">{job.createdBy}</div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">Word Count</span>
            </div>
            <div className="text-sm text-gray-900">{job.wordCount.toLocaleString()} words</div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">Created On</span>
            </div>
            <div className="text-sm text-gray-900">{job.createdOn}</div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-3 h-3 text-gray-400" />
              <span className="text-xs font-medium text-gray-600">Due Date</span>
            </div>
            <div className="text-sm text-gray-900">{job.dueDate}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
