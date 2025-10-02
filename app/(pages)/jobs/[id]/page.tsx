
"use client"

// React imports
import { useEffect, useState } from 'react'

// Next.js imports
import { useParams, useRouter } from 'next/navigation'

// Internal context imports
import { useTitle } from '@/contexts/TitleContext'

// Internal component imports
import { JobDetailPage } from "@/job-detail-page"
import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"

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
    return (
      <div className="flex-1 flex flex-col bg-white">
        {/* Fixed Header Skeleton */}
        <div className="fixed top-16 left-0 right-0 z-40 bg-white border-b border-gray-200 px-6 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-16" />
              <div className="h-6 w-px bg-gray-200"></div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-3" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
        </div>
        
        <main className="flex-1 p-4 pt-20 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-4">
            {/* Metadata cards skeleton */}
            <div className="grid grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="bg-white border border-gray-200 rounded-[14px] p-4">
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-7 w-7 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-20 mb-2" />
                      <Skeleton className="h-6 w-24" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            
            {/* Content skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="p-6">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </Card>
              </div>
              <div>
                <Card className="p-6">
                  <Skeleton className="h-6 w-24 mb-4" />
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!job) {
    return <div className="flex items-center justify-center min-h-screen">Job not found</div>
  }

  return (
    <JobDetailPage job={job} onBack={handleBack} />
  )
}

export default JobDetailPageWrapper