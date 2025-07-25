"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useTitle } from '@/contexts/TitleContext'


import { getProject, Project } from '@/services/projectService'
import { JobCreationFlow } from "@/job-creation-flow"

const Page = () => {


    const params = useParams()
    const { setTitle } = useTitle()
    const [project, setProject] = useState<Project | null>(null)

    const handleJobSubmit = (jobData: any) => {
    console.log("Job created:", jobData)
    // setShowJobCreation(false)
  }

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const projectData = await getProject(parseInt(params.id as string))
                setProject(projectData)
                setTitle(`Create Job - ${projectData.project_name}`)
            } catch (error) {
                console.error('Error fetching project:', error)
                setTitle('Create Job')
            }
        }

        fetchProject()
    }, [params.id, setTitle])

    // return (
    //     return <JobCreationFlow project={project} onBack={() => setShowJobCreation(false)} onSubmit={handleJobSubmit} />
    // )

    return <JobCreationFlow project={project} onBack={() => {}} onSubmit={handleJobSubmit} />
}

export default Page;