
"use client"

// React imports
import { useEffect, useState } from 'react'

// Next.js imports
import { useParams, useRouter } from 'next/navigation'

// Internal context imports
import { useTitle } from '@/contexts/TitleContext'

// Internal component imports
import { JobDetailPage } from "@/job-detail-page"

// Services
import { getJobFileDetails } from '@/services/jobService'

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
        // Fetch real job data from API
        const response = await getJobFileDetails(Number(id))
        
        if (response.success && response.data) {
          const jobData: Job = {
            id: id as string,
            name: response.data.job_name || `Job #${id}`,
            language: response.data.target_language || '',
            stages: [],
            status: "in-progress",
            progress: 0
          }
          
          setJob(jobData)
          setTitle(`Job: ${jobData.name}`)
        } else {
          // Fallback if API fails
          const fallbackJob: Job = {
            id: id as string,
            name: `Job #${id}`,
            language: '',
            stages: [],
            status: "in-progress",
            progress: 0
          }
          setJob(fallbackJob)
          setTitle('Job Details')
        }
      } catch (error) {
        console.error('Error fetching job:', error)
        // Fallback if error occurs
        const fallbackJob: Job = {
          id: id as string,
          name: `Job #${id}`,
          language: '',
          stages: [],
          status: "in-progress",
          progress: 0
        }
        setJob(fallbackJob)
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
    return <div className="flex items-center justify-center min-h-screen">Loading job details...</div>
  }

  if (!job) {
    return <div className="flex items-center justify-center min-h-screen">Job not found</div>
  }

  return (
    <JobDetailPage job={job} onBack={handleBack} />
  )
}

export default JobDetailPageWrapper