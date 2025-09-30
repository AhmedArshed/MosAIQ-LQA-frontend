import { apiRequest } from './api'

export type User = {
  id: number
  email: string
  first_name: string
  last_name: string
  display_name?: string
  role?: "translator" | "editor" | "manager" | "admin"
} 

export type Client = {
  id: number
  // display_name: string
  user_info: User
  industry: string
}

export type ProjectLanguage = {
  id: number
  name: string
  code: string
}

export type Project = {
  id: number
  project_name: string
  description: string | null
  user: User
  client: Client
  source_languages: ProjectLanguage[]
  target_languages: ProjectLanguage[]
  status: string
  created_at: string
  updated_at: string
}

export type ClientProjectsSummary = {
  total_projects: number
  active_projects: number
  total_jobs: number
  active_jobs: number
}

export type ClientProjectsResponse = {
  client: {
    id: number
    company_name?: string
    email?: string
    created_at?: string
    updated_at?: string
  }
  projects: {
    data: Project[]
    summary?: ClientProjectsSummary
  }
}



export type ProjectListApiResponse = {
  status: string;
  message: string;
  data: Project[];
  meta?: any;
  pagination?: {
    current_page: number;
    page_size: number;
    total_pages: number;
    total_items: number;
    has_next: boolean;
    has_previous: boolean;
    next_page: number | null;
    previous_page: number | null;
  };
};


export type CreateTermBaseTemplatePayload = {
  name : string
  description: string
  term_base: number
}


export type ProjectTermBaseTemplateListResponse = {
  data: {
    id: number
    name: string
    description: string
    term_base: number
  }[]
}

export type ProjectStyleGuideTemplateListResponse = {
  data: {
    id: number
    name: string
    style_guide : number
  }[]
}


export type RecentProjects = {
  data : {
    id: number
    user: number
    project: {
      id: number
      project_name: string
    }
    visited_at: string
  }[]
}



import { CreateProjectPayload } from "@/interfaces/projects"

export type GetProjectsParams = {
  search?: string;
  status?: string;
  is_active?: boolean;
  ordering?: string;
  page?: number;
  page_size?: number;
  [key: string]: any;
};


export type ProjectJobListResponse = {
  status: string;
  message: string;
  data: {
    id: number;
    user: number;
    source_language: ProjectLanguage;
    target_language: ProjectLanguage;
    name: string;
    status: string;
    current_step: string;
    completed_steps: string[];
    is_fully_configured: boolean;
    created_at: string;
    updated_at: string;
  }[];
  meta?: any;
  pagination?: {
    current_page: number;
    page_size: number;
    total_pages: number;
    total_items: number;
    has_next: boolean;
    has_previous: boolean;
    next_page: number | null;
    previous_page: number | null;
  };
};



export async function getProjects(params?: GetProjectsParams): Promise<ProjectListApiResponse> {
  let url = '/projects/list';
  if (params) {
    const query = Object.entries(params)
      .filter(([_, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (query) url += `?${query}`;
  }
  return apiRequest(url, 'GET');
}

export async function getProject(id: string): Promise<Project> {
  const url = `/projects/${id}/`
  return apiRequest(url, 'GET');
}

export async function getProjectById(id: string): Promise<Project> {
  return apiRequest(`/projects/${id}/`, 'GET')
}





export async function createProject(projectData: CreateProjectPayload): Promise<Project> {
  return apiRequest('/projects/create/', 'POST', projectData)
}


export async function createTermBaseTemplate(projectId: string, payload: CreateTermBaseTemplatePayload): Promise<any> {
  return apiRequest(`/projects/${projectId}/term-base-template/create/`, 'POST', payload)
}


export async function getProjectTermBaseTemplates(projectId: string): Promise<ProjectTermBaseTemplateListResponse> {
  return apiRequest(`/projects/${projectId}/term-base-template/list/`, 'GET')
}

export async function getProjectStyleGuideTemplates(projectId: string): Promise<ProjectStyleGuideTemplateListResponse> {
  return apiRequest(`/projects/${projectId}/style-guide/list/`, 'GET')
}

export async function getUserProjectVisits(): Promise<RecentProjects> {
  return apiRequest('/user-project-visits/', 'GET')
}

export async function getClientProjects(clientId: number): Promise<ClientProjectsResponse> {
  return apiRequest(`/projects/clients/${clientId}/`, 'GET')
}


export type GetProjectJobsParams = {
  search?: string;
  status?: string;
  is_active?: boolean;
  ordering?: string;
  page?: number;
  page_size?: number;
  [key: string]: any;
};

export async function getProjectJobs(
  projectId: number,
  params?: GetProjectJobsParams
): Promise<ProjectJobListResponse> {
  let url = `/projects/${projectId}/jobs/`;
  if (params) {
    const query = Object.entries(params)
      .filter(([_, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (query) url += `?${query}`;
  }
  return apiRequest(url, 'GET');
}




// export async function updateProject(id: number, projectData: Partial<Project>): Promise<Project> {
//   return apiRequest(`/projects/${id}`, 'PUT', projectData)
// }

// export async function deleteProject(id: number): Promise<void> {
//   return apiRequest(`/projects/${id}`, 'DELETE')
// }
