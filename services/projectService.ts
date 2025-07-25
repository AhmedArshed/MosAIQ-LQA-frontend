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


export type ProjectResponse = {
  data: Project[]
}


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


import { CreateProjectPayload } from "@/interfaces/projects"

export async function getProjects(): Promise<ProjectResponse> {
  return apiRequest('/projects/list', 'GET')
}

export async function getProject(id: number): Promise<Project> {
  return apiRequest(`/projects/${id}`, 'GET')
}





export async function createProject(projectData: CreateProjectPayload): Promise<Project> {
  return apiRequest('/projects/create', 'POST', projectData)
}


export async function createTermBaseTemplate(projectId : number , payload: CreateTermBaseTemplatePayload): Promise<any> {
  return apiRequest(`/projects/${projectId}/term-base-template/create/`, 'POST', payload)
}


export async function getProjectTermBaseTemplates(projectId: number): Promise<ProjectTermBaseTemplateListResponse> {
  return apiRequest(`/projects/${projectId}/term-base-template/list/`, 'GET')
}

export async function getProjectStyleGuideTemplates(projectId: number): Promise<ProjectStyleGuideTemplateListResponse> {
  return apiRequest(`/projects/${projectId}/style-guide-template/list/`, 'GET')
}


// export async function updateProject(id: number, projectData: Partial<Project>): Promise<Project> {
//   return apiRequest(`/projects/${id}`, 'PUT', projectData)
// }

// export async function deleteProject(id: number): Promise<void> {
//   return apiRequest(`/projects/${id}`, 'DELETE')
// }
