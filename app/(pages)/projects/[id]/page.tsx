"use client"

import { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { getLanguages, Language } from '@/services/langService';
import { useProjectJobList } from '@/reactQuery/hooks/useProjectJobList'
import { useParams, useRouter } from 'next/navigation'
import { useTitle } from '@/contexts/TitleContext'
import { getProject, Project, updateProject, getProjectDetails } from '@/services/projectService'
import { getJobsCurrentStatus } from '@/services/jobService'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { ProjectHeader } from "@/components/project-header"
import { JobsTable } from '@/components/jobs-table'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import { StageProgressDisplay } from '@/components/stage-progress-display'
import { ClientDate } from '@/components/ClientDate'
import { EditModal } from '@/components/projects/enhanced-table/edit-modal'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errorUtils'
import { useAppSelector } from '@/store/hooks'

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
  const currentUser = useAppSelector((s) => s.auth.user);

  // Pagination/filter/order state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 400);
  const [orderBy, setOrderBy] = useState<string>('name');
  const [orderDirection, setOrderDirection] = useState<'asc' | 'desc'>('asc');
  const [language, setLanguage] = useState<string>("");
  const [languages, setLanguages] = useState<Language[]>([]);
  
  // Real-time status polling
  const [jobsWithStatus, setJobsWithStatus] = useState<any[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Track previous AI processing statuses for toast notifications
  const previousAiStatusRef = useRef<Map<number, string>>(new Map());
  
  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  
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

  // Normalize jobs and pagination with memoization to keep stable references
  const { jobsRaw, pagination } = useMemo(() => {
    let normalizedJobs: any[] = []
    let pg: any = undefined
    if (jobsData && Array.isArray((jobsData as any).jobs)) {
      normalizedJobs = (jobsData as any).jobs
      pg = (jobsData as any).pagination
    } else if (jobsData && Array.isArray((jobsData as any).data)) {
      normalizedJobs = (jobsData as any).data
      pg = (jobsData as any).pagination
    } else if (Array.isArray(jobsData)) {
      normalizedJobs = jobsData
    }

    if (!normalizedJobs || normalizedJobs.length === 0) {
      normalizedJobs = []
      pg = { current_page: 1, page_size: 10, total_pages: 1, total_items: 0, has_next: false, has_previous: false, next_page: null, previous_page: null }
    }

    return { jobsRaw: normalizedJobs, pagination: pg }
  }, [jobsData])

  // Map ProjectJob to Job for JobsTable - memoized to prevent infinite re-renders
  const jobs = useMemo(() => jobsRaw.map((job) => ({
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
    overall_status: (job as any).overall_status,
    progress: job.progress ?? 0,
    created_by: (job as any).created_by,
  })), [jobsRaw]);

  // Update jobs with status when jobs change (memoized)
  useEffect(() => {
    setJobsWithStatus(jobs)
  }, [jobs])

  // Memoized polling function to prevent recreation on every render
  const pollCurrentStatus = useCallback(async () => {
    if (jobsRaw.length === 0) return;
    
    try {
      const jobIds = jobsRaw.map(job => parseInt(job.id));
      const response = await getJobsCurrentStatus(jobIds);
      
      if (response.success && response.data.length > 0) {
        // Update jobs with latest status data using jobsRaw to avoid dependency issues
        const updatedJobs = jobsRaw.map(job => {
          const statusData = response.data.find(status => status.id === parseInt(job.id));
          if (statusData) {
            const jobId = parseInt(job.id);
            
            // Check AI Processing stage status for changes
            const aiProcessingStage = statusData.stages?.find(
              (s: any) => s.name.toLowerCase() === 'ai processing'
            );
            
            if (aiProcessingStage) {
              const currentAiStatus = aiProcessingStage.status?.toLowerCase();
              const previousAiStatus = previousAiStatusRef.current.get(jobId);
              
              // Show toast when AI Processing status changes to completed or failed
              if (previousAiStatus && previousAiStatus !== currentAiStatus) {
                if (currentAiStatus === 'completed') {
                  toast.success(`AI Processing completed successfully for "${job.name}"`);
                } else if (currentAiStatus === 'failed') {
                  toast.error(`AI Processing failed for "${job.name}"`);
                }
              }
              
              // Update the previous status
              previousAiStatusRef.current.set(jobId, currentAiStatus);
            }
            
            // Transform the raw job data to match the expected format
            return {
              id: typeof job.id === 'number' ? String(job.id) : job.id,
              name: job.name,
              sourceLanguage: (job as any).source_language?.name || '',
              targetLanguage: (job as any).target_language?.name || '',
              language: (job as any).source_language?.name || '',
              stages: statusData.stages || [],
              status: statusData.status || job.status,
              overall_status: statusData.overall_status || (job as any).overall_status,
              current_stage: statusData.current_stage,
              current_stage_status: statusData.current_stage_status,
              progress: statusData.progress ?? (job.progress ?? 0),
              created_by: (job as any).created_by,
            };
          }
          // Return original mapped job if no status data found
          return {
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
            overall_status: (job as any).overall_status,
            current_stage: (job as any).current_stage,
            current_stage_status: (job as any).current_stage_status,
            progress: job.progress ?? 0,
            created_by: (job as any).created_by,
          };
        });
        setJobsWithStatus(updatedJobs);
      }
    } catch (error) {
      console.error('Error polling job status:', error);
    }
  }, [jobsRaw]);

  // Poll for current status updates
  useEffect(() => {
    // Poll immediately
    pollCurrentStatus();

    // Set up interval for polling every 5 seconds
    intervalRef.current = setInterval(pollCurrentStatus, 5000);

    // Cleanup interval on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [pollCurrentStatus]);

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
        if (!params?.id) return
        const projectData = await getProject(params.id as string)
        setProject(projectData)
        // Set title when you already have the data
        setTitle(`Project: ${projectData.project_name}`)
      } catch (error) {
        const msg = getErrorMessage(error)
        console.warn('Error fetching project:', msg)
        toast.error(msg)
        setTitle('Project Details')
      }
    }

    fetchProject()
  }, [params.id, setTitle])

  const handleBack = () => {
    router.back()
  }

  const handleEditProject = () => {
    setEditModalOpen(true)
  }

  const handleEditSave = async (updatedProject: any) => {
    try {
      const response = await updateProject(Number(project?.id), updatedProject)
      if (response.success) {
        toast.success("Project updated successfully")
        // Refresh project data
        const updatedProjectData = await getProject(params.id as string)
        setProject(updatedProjectData)
        setEditModalOpen(false)
      } else {
        toast.error("Failed to update project")
      }
    } catch (error) {
      console.error('Error updating project:', error)
      toast.error("Failed to update project")
    }
  }

  if (jobsError) {
    return <div className="p-8 text-center text-red-500">Error loading jobs.</div>;
  }

  const handlePaginationChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      <ProjectHeader
        project={project}
        clientName={project?.client?.user_info?.display_name || 'Unknown Client'}
        onBack={handleBack}
        onEdit={currentUser?.role !== 'client' ? handleEditProject : undefined}
        showCreateJob={currentUser?.role !== 'client'}
      />
      
      <main className="flex-1 p-4 overflow-auto bg-white">
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Project Metadata - Card Grid */}
          <div className="grid grid-cols-4 gap-3">
            {project ? (
              <>
                {/* Client Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                      <span className="material-icons-round text-blue-600 text-sm">business</span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Client</div>
                      <div className="text-lg font-semibold text-gray-900">
                        {project.client?.user_info?.display_name || 
                         (project.client as any)?.display_name || 
                         (project.client as any)?.name || 
                         (project as any)?.client_name ||
                         (project.client?.user_info?.first_name && project.client?.user_info?.last_name 
                           ? `${project.client.user_info.first_name} ${project.client.user_info.last_name}`
                           : project.client?.user_info?.email || 'Client #' + project.client?.id)}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Created Date Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-green-50 border border-green-100 flex items-center justify-center">
                      <span className="material-icons-round text-green-600 text-sm">schedule</span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Created</div>
                      <ClientDate 
                        date={project.created_at} 
                        format="short"
                        className="text-lg font-semibold text-gray-900"
                      />
                    </div>
                  </div>
                </Card>

                {/* Source Languages Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-purple-50 border border-purple-100 flex items-center justify-center">
                      <span className="material-icons-round text-purple-600 text-sm">translate</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-500 mb-1">Source Languages</div>
                      <div className="flex flex-wrap gap-1">
                        {project.source_languages?.length > 0 ? (
                          project.source_languages.map((lang: any, index: number) => (
                            <Badge key={`src-${index}`} variant="outline" className="text-xs px-2 py-0.5 bg-blue-50 border-blue-200 text-blue-700">
                              {lang.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500">None</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Target Languages Card */}
                <Card className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center">
                      <span className="material-icons-round text-orange-600 text-sm">language</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-500 mb-1">Target Languages</div>
                      <div className="flex flex-wrap gap-1">
                        {project.target_languages?.length > 0 ? (
                          project.target_languages.map((lang: any, index: number) => (
                            <Badge key={`tgt-${index}`} variant="outline" className="text-xs px-2 py-0.5 bg-green-50 border-green-200 text-green-700">
                              {lang.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500">None</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </>
            ) : (
              // Loading skeleton for project metadata
              <>
                {[...Array(4)].map((_, index) => (
                  <Card key={index} className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-7 w-7 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </Card>
                ))}
              </>
            )}
          </div>
          
          {/* Overall Progress Display */}
          <div>
            <StageProgressDisplay 
              jobs={jobsWithStatus.length > 0 ? jobsWithStatus : jobs} 
              isLoading={jobsLoading}
            />
          </div>
          
          {/* Jobs Table */}
          <JobsTable
            jobs={jobsWithStatus.length > 0 ? jobsWithStatus : jobs}
            pagination={pagination}
            pageSizeOptions={[10, 20, 50, 100]}
            onPaginationChange={(newPage, newPageSize) => {
              setPage(newPage);
              setPageSize(newPageSize);
            }}
            searchValue={search}
            hideActions={currentUser?.role === 'client'}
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
        </div>
      </main>
      
      {/* Edit Project Modal */}
      <EditModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleEditSave}
        data={project}
      />
    </div>
  );
}


export default ProjectDetails