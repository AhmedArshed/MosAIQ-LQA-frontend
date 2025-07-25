
"use client"

// React imports
import { useEffect, useState } from 'react'

// Next.js imports
import { useParams, useRouter } from 'next/navigation'

// Internal context imports
import { useTitle } from '@/contexts/TitleContext'

// Internal component imports
import { JobDetailPage } from "@/job-detail-page"

// Types
interface Job {
  id: string
  name: string
  language: string
  stages: any[]
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
  progress: number
}

const JobDetailPageWrapper = () => {
  const { id } = useParams()
  const { setTitle } = useTitle()
  const router = useRouter()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchJob = async () => {
      try {
        // TODO: Replace with actual API call
        // const jobData = await getJob(id as string)
        
        // Mock data for now
        const mockJob: Job = {
          id: id as string,
          name: "Sample Job",
          language: "French (FR)",
          stages: [],
          status: "in-progress",
          progress: 75
        }
        
        setJob(mockJob)
        setTitle(`Job: ${mockJob.name}`)
      } catch (error) {
        console.error('Error fetching job:', error)
        setTitle('Job Details')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchJob()
    }
  }, [id, setTitle])

  const handleBack = () => {
    router.back()
  }

  if (loading) {
    return <div>Loading job details...</div>
  }

  if (!job) {
    return <div>Job not found</div>
  }

  return (
    <JobDetailPage job={job} onBack={handleBack} />
  )
}

export default JobDetailPageWrapper