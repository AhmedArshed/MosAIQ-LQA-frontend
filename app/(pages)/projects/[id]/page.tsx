"use client"

import { useEffect, useState } from 'react'
// import { ProjectHeader } from "@/components/project-header"
import { JobStats } from "@/components/job-stats"
// import { JobsControls } from "@/components/jobs-controls"
import { JobsTable } from "@/components/jobs-table"
// import { JobCreationFlow } from "@/job-creation-flow"
// import { AppSidebar } from "@/components/app-sidebar"
// import { JobDetailPage } from "@/job-detail-page"

import { useParams, useRouter } from 'next/navigation'
import { useTitle } from '@/contexts/TitleContext'
import { getProject, Project } from '@/services/projectService'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Filter, Download, Upload, Plus } from "lucide-react"
// import Link from 'next/link'
import { ProjectHeader } from "@/components/project-header"

interface ProjectDetailsProps {
  project: {
    name: string
    client: string
  }
  onBack: () => void
}

export function ProjectDetails() {


  // const [showJobCreation, setShowJobCreation] = useState(false)
  // const [selectedJob, setSelectedJob] = useState<any>(null)

  const params = useParams()
  const { setTitle } = useTitle()
  const [project, setProject] = useState<Project | null>(null)

  const jobs = [
    {
      id: "1",
      name: "Homepage Translation",
      language: "French (FR)",
      stages: [
        {
          name: "AI Processing",
          status: "completed" as const,
          totalTasks: 15,
          completedTasks: 15,
          agents: [
            { name: "Agent GPT-4", completed: 8, total: 8 },
            { name: "Agent Claude", completed: 7, total: 7 },
          ],
        },
        {
          name: "Human Review",
          status: "in-progress" as const,
          totalTasks: 10,
          completedTasks: 7,
          agents: [
            { name: "Sarah Johnson", completed: 4, total: 5 },
            { name: "Marc Dubois", completed: 3, total: 5 },
          ],
        },
        {
          name: "Client Review",
          status: "pending" as const,
          totalTasks: 5,
          completedTasks: 0,
          agents: [{ name: "Client Portal", completed: 0, total: 5 }],
        },
      ],
      status: "in-progress" as const,
      progress: 75,
    },
    {
      id: "2",
      name: "Product Descriptions",
      language: "German (DE)",
      stages: [
        {
          name: "AI Processing",
          status: "completed" as const,
          totalTasks: 20,
          completedTasks: 20,
          agents: [
            { name: "Agent GPT-4", completed: 12, total: 12 },
            { name: "Agent Claude", completed: 8, total: 8 },
          ],
        },
        {
          name: "Human Review",
          status: "completed" as const,
          totalTasks: 12,
          completedTasks: 12,
          agents: [
            { name: "Hans Mueller", completed: 7, total: 7 },
            { name: "Anna Schmidt", completed: 5, total: 5 },
          ],
        },
        {
          name: "Client Review",
          status: "completed" as const,
          totalTasks: 3,
          completedTasks: 3,
          agents: [{ name: "Client Portal", completed: 3, total: 3 }],
        },
      ],
      status: "completed" as const,
      progress: 100,
    },
    {
      id: "3",
      name: "User Manual",
      language: "Spanish (ES)",
      stages: [
        {
          name: "AI Processing",
          status: "completed" as const,
          totalTasks: 25,
          completedTasks: 25,
          agents: [
            { name: "Agent GPT-4", completed: 15, total: 15 },
            { name: "Agent Claude", completed: 10, total: 10 },
          ],
        },
        {
          name: "Human Review",
          status: "in-progress" as const,
          totalTasks: 18,
          completedTasks: 10,
          agents: [
            { name: "Maria Garcia", completed: 6, total: 9 },
            { name: "Carlos Rodriguez", completed: 4, total: 9 },
          ],
        },
        {
          name: "Client Review",
          status: "pending" as const,
          totalTasks: 8,
          completedTasks: 0,
          agents: [{ name: "Client Portal", completed: 0, total: 8 }],
        },
      ],
      status: "review" as const,
      progress: 60,
    },
    {
      id: "4",
      name: "Marketing Copy",
      language: "Japanese (JA)",
      stages: [
        {
          name: "AI Processing",
          status: "pending" as const,
          totalTasks: 12,
          completedTasks: 0,
          agents: [
            { name: "Agent GPT-4", completed: 0, total: 6 },
            { name: "Agent Claude", completed: 0, total: 6 },
          ],
        },
        {
          name: "Human Review",
          status: "pending" as const,
          totalTasks: 8,
          completedTasks: 0,
          agents: [
            { name: "Yuki Tanaka", completed: 0, total: 4 },
            { name: "Hiroshi Sato", completed: 0, total: 4 },
          ],
        },
        {
          name: "Client Review",
          status: "pending" as const,
          totalTasks: 4,
          completedTasks: 0,
          agents: [{ name: "Client Portal", completed: 0, total: 4 }],
        },
      ],
      status: "pending" as const,
      progress: 0,
    },
    {
      id: "5",
      name: "Legal Documents",
      language: "Italian (IT)",
      stages: [
        {
          name: "AI Processing",
          status: "failed" as const,
          totalTasks: 8,
          completedTasks: 2,
          agents: [
            { name: "Agent GPT-4", completed: 2, total: 4 },
            { name: "Agent Claude", completed: 0, total: 4 },
          ],
        },
        {
          name: "Human Review",
          status: "pending" as const,
          totalTasks: 6,
          completedTasks: 0,
          agents: [
            { name: "Marco Rossi", completed: 0, total: 3 },
            { name: "Giulia Ferrari", completed: 0, total: 3 },
          ],
        },
        {
          name: "Client Review",
          status: "pending" as const,
          totalTasks: 3,
          completedTasks: 0,
          agents: [{ name: "Client Portal", completed: 0, total: 3 }],
        },
      ],
      status: "on-hold" as const,
      progress: 25,
    },
  ]

  const stats = {
    totalJobs: jobs.length,
    inProgress: jobs.filter((job) => job.status === "in-progress").length,
    completed: jobs.filter((job) => job.status === "completed").length,
    pending: jobs.filter((job) => job.status === "pending").length,
  }

  // const handleJobSubmit = (jobData: any) => {
  //   console.log("Job created:", jobData)
  //   setShowJobCreation(false)
  // }

  // const handleJobClick = (job: any) => {
  //   setSelectedJob(job)
  // }

  const router = useRouter()

  // if (selectedJob) {
  //   return <JobDetailPage job={selectedJob} onBack={() => setSelectedJob(null)} />
  // }

  // if (showJobCreation) {
  //   return <JobCreationFlow project={project} onBack={() => setShowJobCreation(false)} onSubmit={handleJobSubmit} />
  // }


  useEffect(() => {
    const fetchProject = async () => {
      try {
        const projectData = await getProject(parseInt(params.id as string))
        setProject(projectData)
        // Set title when you already have the data
        setTitle(`Project: ${projectData.project_name}`)
      } catch (error) {
        console.error('Error fetching project:', error)
        setTitle('Project Details')
      }
    }

    fetchProject()
  }, [params.id, setTitle])

  const handleBack = () => {
    router.back()
  }

  return (
    <main className="flex-1 p-3">

      <ProjectHeader
          // projectName={project?.name}
          project={project}
          clientName={project?.client?.display_name || 'Unknown Client'}
          onBack={handleBack}
          // onNewJob={() => setShowJobCreation(true)}
        />

          <JobStats {...stats} />
          

          
          <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <span className="text-sm text-gray-600">All Jobs</span>
          <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
            {stats.totalJobs}
          </Badge>
        </div>
        <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
          <Filter className="w-3 h-3 mr-1" />
          Filter
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
          <Upload className="w-3 h-3 mr-1" />
          Import
        </Button>
        <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
          <Download className="w-3 h-3 mr-1" />
          Export
        </Button>
      </div>
    </div>
          <JobsTable jobs={jobs}  />
        </main>
  )
}


export default ProjectDetails