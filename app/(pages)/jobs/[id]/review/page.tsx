"use client"

import { LQAReviewer } from '@/components/job-reviewer/lqa-reviewer'
import { useParams } from 'next/navigation'

export default function JobReviewPage() {
  const params = useParams()
  const jobId = params.id as string

  // Mock data - replace with actual API calls
  const jobData = {
    jobId: jobId,
    jobName: "Sample Translation Job",
    fileName: "LQE_Samples_FR_before SME.xlsx"
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      <LQAReviewer 
        jobId={jobData.jobId}
        jobName={jobData.jobName}
        fileName={jobData.fileName}
      />
    </div>
  )
} 