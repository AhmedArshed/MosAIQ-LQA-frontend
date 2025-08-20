import { apiRequest } from './api'



export type JobBasicStepPayload = {
    name: string
    source_language: number
    target_language: number
    project : number
}


export type JobBasicStepResponse = {
    data : {
        id: number
        name: string
    }
}

export type JobProject = {
    id: number
    project_name: string
}

export type JobDetailsResponse = {
    data:{
        id: number
        name: string
        source_language : number
        target_language : number
        user : number | null
        project: JobProject | null
        current_step: string
        completed_steps: string[]
       
    }
}

export type Job = {
    id: number
    name: string
    source_language : number
    target_language : number
    user : number | null
    project: JobProject | null
    current_step: string
    completed_steps: string[]
}



export type SourceFileUpdatePayload = {
  file: number;
  name: string;
  src_column: string;
  trg_column: string;
  is_include_hidden_rows: boolean;
  job: number;
};


export type CreateTermBasePayload = {
  name : string;
  file: number;
  cutoff: number;
  fuzzy_length: number;
  src_header: string;
  trg_header: string;
  
};


export type CreateStyleGuidePayload = {
  name: string;
  src : string;
  file?: number;
  text?: string;
  style_guide?: number;

}


export type aiProvider = {
  data : {
    id: number
    name: string
    created_at: string
    updated_at: string
    api_base_url: string
    api_version: string
    api_key: string
    models: {
      id: number
      name: string
      status: string
      created_at: string
      updated_at: string
    }[]
  }

}



export type JobAgentConfigPayload = {
  agent1: {
    provider: string
    model: string
    temperature: number
    batchSize: number
  }
  agent2: {
    provider: string
    model: string
    temperature: number
    batchSize: number
  }
}




export async function createJob(jobPayloadData: JobBasicStepPayload): Promise<JobBasicStepResponse> {
  return apiRequest('/jobs/create/', 'POST', jobPayloadData)
}

export async function getJobDetails(jobId: number): Promise<JobDetailsResponse> {
  return apiRequest(`/jobs/${jobId}/`, 'GET');
}

export async function uploadDocument(file: File): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);
formData.append('name', Math.random().toString(36).substring(2, 12));
  return apiRequest('/documents/upload/', 'POST', formData);
}

export async function updateJobSourceFile(payload: SourceFileUpdatePayload): Promise<any> {
  return apiRequest('/jobs/source-file-update/', 'POST', payload);
}

export async function updateJobTermBaseConfig(jobId: number, payload: CreateTermBasePayload): Promise<any> {
  return apiRequest(`/jobs/${jobId}/term-base/update/`, 'POST', payload);
}

// Create Style Guide For A Job
export async function createStyleGuide(jobId: number, payload: CreateStyleGuidePayload): Promise<any> {
  return apiRequest(`/jobs/${jobId}/style-guide/create/`, 'POST', payload);
}

export async function getAiProviders(): Promise<aiProvider> {
  return apiRequest('/ai-providers/list/', 'GET');
}

export async function createAiJob(jobId: number, payload: JobAgentConfigPayload): Promise<any> {
  return apiRequest(`/jobs/${jobId}/agent/create/`, 'POST', payload);
}

export async function getJobStats(): Promise<{
  total_jobs: number;
  in_progress: number;
  completed: number;
  pending: number;
}> {
  return apiRequest('/jobs/stats/', 'GET')
}