"use client"

import { useEffect, useState } from 'react'
import { getLanguages, Language } from '@/services/langService';
import { useProjectJobList } from '@/reactQuery/hooks/useProjectJobList'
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
        name: 'Sample Job',
        source_language: { name: 'English' },
        stages: [
          { name: 'AI Processing', status: 'completed', totalTasks: 10, completedTasks: 10, agents: [{ name: 'Agent 1', completed: 5, total: 5 }] },
          { name: 'Human Review', status: 'pending', totalTasks: 5, completedTasks: 0, agents: [{ name: 'Reviewer', completed: 0, total: 5 }] }
        ],
        status: 'in-progress',
        progress: 66,
      },
    ];
    pagination = { current_page: 1, page_size: 10, total_pages: 1, total_items: 1, has_next: false, has_previous: false, next_page: null, previous_page: null };
  }

  const stats = {
    totalJobs: jobsRaw.length,
    inProgress: jobsRaw.filter((job) => job.status === "in-progress").length,
    completed: jobsRaw.filter((job) => job.status === "completed").length,
    pending: jobsRaw.filter((job) => job.status === "pending").length,
  };

  // Map ProjectJob to Job for JobsTable
  const jobs = jobsRaw.map((job) => ({
    id: String(job.id),
    name: job.name,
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

  if (jobsLoading) {
    return <div className="p-8 text-center text-gray-500">Loading jobs...</div>;
  }
  if (jobsError) {
    return <div className="p-8 text-center text-red-500">Error loading jobs.</div>;
  }

  return (
    <main className="flex-1 p-3">
      <ProjectHeader
        project={project}
        clientName={project?.client?.user_info?.display_name || 'Unknown Client'}
        onBack={handleBack}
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
          <div className="flex items-center gap-2">
            <label htmlFor="language-filter" className="text-xs text-gray-600">Language:</label>
            <select
              id="language-filter"
              className="border rounded px-2 py-1 text-xs"
              value={language}
              onChange={e => {
                setLanguage(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All</option>
              {languages.map(lang => (
                <option key={lang.id} value={lang.id}>{lang.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Upload className="w-3 h-3 mr-1" />
            Import
          </Button> */}
          {/* <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
            <Download className="w-3 h-3 mr-1" />
            Export
          </Button> */}
        </div>
      </div>
      <JobsTable
        jobs={jobs}
        pagination={pagination}
        pageSizeOptions={[10, 20, 50, 100]}
        onPageChange={setPage}
        onPageSizeChange={size => {
          setPageSize(size);
          setPage(1);
        }}
        searchValue={search}
        onSearchChange={value => {
          setSearch(value);
          setPage(1);
        }}
        orderBy={orderBy}
        orderDirection={orderDirection}
        onOrderChange={(col, dir) => {
          setOrderBy(col);
          setOrderDirection(dir);
          setPage(1);
        }}
      />
    </main>
  );
}


export default ProjectDetails