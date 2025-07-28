"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft,  Plus, Settings, Users } from "lucide-react"
import Link from "next/link"

interface ProjectHeaderProps {
  // projectName: string
  clientName: string | null
  project: any
  onBack: () => void
  
  // onNewJob: () => void
}

export function ProjectHeader({  clientName, project, onBack }: ProjectHeaderProps) {
  return (
    <div className="bg-white  px-4 py-2 mb-3 rounded-md shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md bg-green-300" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{project?.project_name}</h1>
            <p className="text-sm text-gray-600">{clientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Users className="w-3 h-3 mr-1" />
            Team
          </Button> */}
          {/* <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Settings className="w-3 h-3 mr-1" />
            Settings
          </Button> */}
          <Link 
          className="inline-flex items-center justify-center bg-[#35b083] hover:bg-[#2d9970] text-white h-6 text-xs px-3 rounded-md transition-colors duration-200 font-medium" 
          href="/projects/[id]/create-job" 
          as={`/projects/${project?.id}/create-job`}
        >
          <Plus className="w-3 h-3 mr-1" />
          New Job
        </Link>
          {/* <Button className="bg-[#35b083] hover:bg-[#2d9970] h-6 text-xs rounded-md" onClick={onNewJob}>
            <Plus className="w-3 h-3 mr-1" />
            New Job
          </Button> */}
        </div>
      </div>
    </div>
  )
}
