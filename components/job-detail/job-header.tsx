"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, FolderOpen, ChevronRight, Briefcase } from "lucide-react"
import { useRouter } from 'next/navigation'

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
  projectId?: string
  projectName?: string
}

export function JobHeader({ job, onBack, projectId, projectName }: JobHeaderProps) {
  const router = useRouter()

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-2.5 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          {/* Divider */}
          <div className="h-6 w-px bg-gray-200"></div>
          
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div 
              className="flex items-center gap-1 hover:text-gray-700 cursor-pointer transition-colors"
              onClick={() => router.push('/projects')}
            >
              <FolderOpen className="w-3 h-3" />
              <span>MosAIQ</span>
            </div>
            {projectName && projectId && (
              <>
                <ChevronRight className="w-3 h-3" />
                <div 
                  className="flex items-center gap-1 hover:text-gray-700 cursor-pointer transition-colors"
                  onClick={() => router.push(`/projects/${projectId}`)}
                >
                  <span>{projectName}</span>
                </div>
              </>
            )}
            <ChevronRight className="w-3 h-3" />
            <div className="flex items-center gap-1 text-[#35b083]">
              <Briefcase className="w-3 h-3" />
              <span className="font-medium">{job.name}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
