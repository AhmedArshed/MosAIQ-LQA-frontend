"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useTitle } from '@/contexts/TitleContext'
import { getProject, Project } from '@/services/projectService'
import { JobCreationFlow } from "@/job-creation-flow"
import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"

const Page = () => {
    const params = useParams()
    const { setTitle } = useTitle()
    const [project, setProject] = useState<Project | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const handleJobSubmit = (jobData: any) => {
        console.log("Job created:", jobData)
        // Redirect to jobs table page after successful job creation
        window.location.href = `/projects/${params.id}`
    }

    useEffect(() => {
        const fetchProject = async () => {
            try {
                setLoading(true)
                setError(null)
                const projectData = await getProject(parseInt(params.id as string))
                setProject(projectData)
                setTitle(`Create Job - ${projectData.project_name}`)
            } catch (error) {
                console.error('Error fetching project:', error)
                setError('Failed to load project data')
                setTitle('Create Job')
            } finally {
                setLoading(false)
            }
        }

        fetchProject()
    }, [params.id, setTitle])

    if (loading) {
        return (
            <div className="flex h-screen bg-gray-50">
                <div className="w-72 bg-white border-r border-gray-200 p-6">
                    <Skeleton className="h-6 w-32 mb-2" />
                    <Skeleton className="h-4 w-48 mb-8" />
                    <div className="space-y-3">
                        {[...Array(4)].map((_, index) => (
                            <div key={index} className="flex items-start gap-4 p-4">
                                <Skeleton className="w-10 h-10 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-32" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex-1 flex flex-col">
                    <div className="bg-white border-b border-gray-200 px-6 py-4">
                        <Skeleton className="h-6 w-64" />
                    </div>
                    <div className="flex-1 p-6">
                        <div className="max-w-4xl mx-auto">
                            <Card className="p-6">
                                <Skeleton className="h-6 w-32 mb-4" />
                                <div className="space-y-4">
                                    <Skeleton className="h-32 w-full" />
                                    <div className="grid grid-cols-2 gap-4">
                                        <Skeleton className="h-10 w-full" />
                                        <Skeleton className="h-10 w-full" />
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (error || !project) {
        return (
            <div className="flex h-screen bg-gray-50 items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Project</h2>
                    <p className="text-gray-600 mb-4">{error || 'Project not found'}</p>
                    <button 
                        onClick={() => window.history.back()} 
                        className="text-[#35b083] hover:text-[#2d9970] font-medium"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        )
    }

    return <JobCreationFlow project={project} onBack={() => {}} onSubmit={handleJobSubmit} />
}

export default Page