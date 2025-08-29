"use client"

import { useEffect, useState } from 'react'
import { getLanguages, Language } from '@/services/langService';
import { useProjectJobList } from '@/reactQuery/hooks/useProjectJobList'
import { useParams, useRouter } from 'next/navigation'
import { useTitle } from '@/contexts/TitleContext'
import { getProject, Project } from '@/services/projectService'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { ProjectHeader } from "@/components/project-header"
import { JobsTable } from '@/components/jobs-table'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import { StageProgressDisplay } from '@/components/stage-progress-display'

interface ProjectDetailsProps {
  project: {
    name: string
    client: string
  }
  onBack: () => void
}


// import { useEffect, useState } from 'react'
import { useDebounce } from 'use-debounce';

function ProjectDetails() {
  const params = useParams();
  const { setTitle } = useTitle();
  const [project, setProject] = useState<Project | null>(null);

  // Pagination/filter/order state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 400);
  const [orderBy, setOrderBy] = useState<string>('name');
  const [orderDirection, setOrderDirection] = useState<'asc' | 'desc'>('asc');
  const [language, setLanguage] = useState<string>("");
  const [languages, setLanguages] = useState<Language[]>([]);
  // Fetch languages for filter dropdown
  useEffect(() => {
    getLanguages().then(res => setLanguages(res.data)).catch(() => setLanguages([]));
  }, []);

  // Compute ordering param for API
  const orderingParam = orderDirection === 'desc' ? `-${orderBy}` : orderBy;

  // Fetch jobs for this project with params
  const projectId = parseInt(params.id as string);
  const {
    data: jobsData,
    isLoading: jobsLoading,
    isError: jobsError,
  } = useProjectJobList(projectId, {
    search: debouncedSearch,
    page,
    page_size: pageSize,
    ordering: orderingParam,
    // status,
    // is_active: true,
    language: language || undefined,
  });

  // Normalize jobsRaw to always be an array
  let jobsRaw: any[] = [];
  let pagination: any = undefined;
  if (jobsData && Array.isArray((jobsData as any).jobs)) {
    jobsRaw = (jobsData as any).jobs;
    pagination = (jobsData as any).pagination;
  } else if (jobsData && Array.isArray((jobsData as any).data)) {
    jobsRaw = (jobsData as any).data;
    pagination = (jobsData as any).pagination;
  } else if (Array.isArray(jobsData)) {
    jobsRaw = jobsData;
  }

  // If jobsRaw is still empty, use dummy data
  if (!jobsRaw || jobsRaw.length === 0) {
    jobsRaw = [
      {
        id: 'dummy-1',
        name: 'Sample Job 1',
        source_language: { name: 'English' },
        target_language: { name: 'French' },
        stages: [
          { name: 'Reviewer 1', status: 'completed', totalTasks: 10, completedTasks: 10, agents: [{ name: 'Reviewer 1', completed: 10, total: 10 }] },
          { name: 'Translator', status: 'in-progress', totalTasks: 5, completedTasks: 3, agents: [{ name: 'Translator', completed: 3, total: 5 }] },
          { name: 'Reviewer 2', status: 'pending', totalTasks: 5, completedTasks: 0, agents: [{ name: 'Reviewer 2', completed: 0, total: 5 }] },
          { name: 'Arbitrator', status: 'pending', totalTasks: 5, completedTasks: 0, agents: [{ name: 'Arbitrator', completed: 0, total: 5 }] }
        ],
        status: 'in-progress',
        progress: 66,
      },
      {
        id: 'dummy-2',
        name: 'Sample Job 2',
        source_language: { name: 'Spanish' },
        target_language: { name: 'German' },
        stages: [
          { name: 'Reviewer 1', status: 'completed', totalTasks: 10, completedTasks: 10, agents: [{ name: 'Reviewer 1', completed: 10, total: 10 }] },
          { name: 'Translator', status: 'completed', totalTasks: 5, completedTasks: 5, agents: [{ name: 'Translator', completed: 5, total: 5 }] },
          { name: 'Reviewer 2', status: 'in-progress', totalTasks: 5, completedTasks: 2, agents: [{ name: 'Reviewer 2', completed: 2, total: 5 }] },
          { name: 'Arbitrator', status: 'pending', totalTasks: 5, completedTasks: 0, agents: [{ name: 'Arbitrator', completed: 0, total: 5 }] }
        ],
        status: 'in-progress',
        progress: 85,
      },
    ];
    pagination = { current_page: 1, page_size: 10, total_pages: 1, total_items: 2, has_next: false, has_previous: false, next_page: null, previous_page: null };
  }

  const stats = {
    totalJobs: jobsRaw.length,
    inProgress: jobsRaw.filter((job) => job.status === "in-progress").length,
    completed: jobsRaw.filter((job) => job.status === "completed").length,
    pending: jobsRaw.filter((job) => job.status === "pending").length,
  };

  // Map ProjectJob to Job for JobsTable
  const jobs = jobsRaw.map((job) => ({
    id: typeof job.id === 'number' ? String(job.id) : job.id,
    name: job.name,
    sourceLanguage: (job as any).source_language?.name || '',
    targetLanguage: (job as any).target_language?.name || '',
    language: (job as any).source_language?.name || '',
    stages: (job.stages || []).map((stage: any) => ({
      ...stage,
      status: stage.status as "completed" | "in-progress" | "pending" | "failed",
    })),
    status: (job.status as "pending" | "in-progress" | "review" | "completed" | "on-hold"),
    progress: job.progress ?? 0,
  }));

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
        const projectData = await getProject(params.id as string)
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

  if (jobsError) {
    return <div className="p-8 text-center text-red-500">Error loading jobs.</div>;
  }

  const handlePaginationChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  return (
    <main className="flex-1 p-4 bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 min-h-screen">
      <ProjectHeader
        project={project}
        clientName={project?.client?.user_info?.display_name || 'Unknown Client'}
        onBack={handleBack}
      />
      
      {/* Project Metadata */}
      <div className="mb-6">
        {project ? (
          <Card className="p-4 bg-white border border-gray-200 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Project Name & Status */}
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#35b083] rounded-lg flex items-center justify-center">
                    <span className="material-icons-round text-white text-sm">folder_special</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-semibold text-gray-900 truncate">{project.project_name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        variant={project.status === 'active' ? "default" : "secondary"}
                        className={`px-2 py-0.5 text-xs font-medium ${
                          project.status === 'active'
                            ? 'bg-[#35b083] text-white border-[#35b083]'
                            : 'bg-orange-100 text-orange-700 border-orange-200'
                        }`}
                      >
                        {project.status}
                      </Badge>
                      <span className="text-xs text-gray-500">ID: {project.id}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Client Information */}
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="material-icons-round text-blue-600 text-sm">business</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Client</p>
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {project.client?.user_info?.display_name || 'Unknown Client'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Created Date */}
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="material-icons-round text-green-600 text-sm">schedule</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Created</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(project.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Last Updated */}
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="material-icons-round text-purple-600 text-sm">update</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Updated</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(project.updated_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Project Details */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Description */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Description</p>
                  <p className="text-sm text-gray-700 leading-relaxed line-clamp-2">
                    {project.description || 'No description available for this project.'}
                  </p>
                </div>

                {/* Source Languages */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Source Languages</p>
                  <div className="flex flex-wrap gap-1">
                    {project.source_languages?.length > 0 ? (
                      project.source_languages.map((lang: any, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs px-2 py-0.5 bg-blue-50 border-blue-200 text-blue-700">
                          {lang.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No languages specified</span>
                    )}
                  </div>
                </div>

                {/* Target Languages */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Target Languages</p>
                  <div className="flex flex-wrap gap-1">
                    {project.target_languages?.length > 0 ? (
                      project.target_languages.map((lang: any, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs px-2 py-0.5 bg-green-50 border-green-200 text-green-700">
                          {lang.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No languages specified</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          // Loading skeleton for project metadata
          <Card className="p-4 bg-white border border-gray-200 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-8 h-8 rounded-lg" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="space-y-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
      
      {/* Overall Progress Display */}
      <div className="mb-6">
        <StageProgressDisplay 
          jobs={jobs} 
          isLoading={jobsLoading}
        />
      </div>
      
      {/* Jobs Table */}
      <JobsTable
        jobs={jobs}
        pagination={pagination}
        pageSizeOptions={[10, 20, 50, 100]}
        onPaginationChange={(newPage, newPageSize) => {
          setPage(newPage);
          setPageSize(newPageSize);
        }}
        searchValue={search}
        onSearchChange={value => {
          setSearch(value);
          setPage(1);
        }}
        orderBy={orderBy}
        orderDirection={orderDirection}
        onOrderChange={(column, direction) => {
          setOrderBy(column);
          setOrderDirection(direction);
          setPage(1);
        }}
        isLoading={jobsLoading}
      />
    </main>
  );
}


export default ProjectDetails