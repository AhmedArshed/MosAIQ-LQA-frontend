import { apiRequest } from './api'



export type JobBasicStepPayload = {
    job_name: string
    source_language_id: number
    target_language_id: number
    source_column: string
    target_column: string
    file_upload_id: number
    ai1_provider_id: number
    ai1_model_id: number
    ai2_provider_id: number
    ai2_model_id: number
    project_id: number
    term_base_id?: number
    style_guide_id?: number
    reviewer_id?: number
    translator_id?: number
    arbitrator_id?: number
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

export type StyleGuideUploadPayload = {
  files: File[];
  client_id: number;
  source_language_id: number;
  target_language_id: number;
}

export type StyleGuideUploadResponse = {
  success: boolean;
  data?: {
    id: number;
    name: string;
    files: Array<{
      id: number;
      name: string;
      url: string;
    }>;
  };
  message?: string;
}

export type StyleGuideUpdatePayload = {
  is_saved: boolean;
}

export type StyleGuideUpdateResponse = {
  success: boolean;
  message?: string;
}


export type AiProvider = {
  id: number
  name: string
  name_display: string
  api_base_url: string
  api_version: string
  status: string
  status_display: string
  created_at: string
  updated_at: string
}

export type AiProvidersResponse = {
  status: string
  message: string
  data: {
    count: number
    next: string | null
    previous: string | null
    results: AiProvider[]
  }
  meta: {
    timestamp: string
    request_id: string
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
  return apiRequest('/lqa/file-upload/', 'POST', formData);
}

export type TermBaseUploadPayload = {
  file: File
  client_id: number
  source_language_id: number
  target_language_id: number
  custom_name?: string
}

export async function uploadTermBase(payload: TermBaseUploadPayload): Promise<any> {
  const formData = new FormData();
  formData.append('file', payload.file);
  formData.append('client_id', payload.client_id.toString());
  formData.append('source_language_id', payload.source_language_id.toString());
  formData.append('target_language_id', payload.target_language_id.toString());
  if (payload.custom_name) {
    formData.append('custom_name', payload.custom_name);
  }
  console.log('Uploading term base with payload:', {
    client_id: payload.client_id,
    source_language_id: payload.source_language_id,
    target_language_id: payload.target_language_id,
    custom_name: payload.custom_name,
    file_name: payload.file.name
  });
  return apiRequest('/term-base/upload/', 'POST', formData);
}

export type TermBaseListParams = {
  client_id: number
  source_language_id: number
  target_language_id: number
  include_data?: boolean
}

export type TermBase = {
  id: number
  name: string
  version: string
  entry_count: number
  created_at: string
  created_by: string
  is_saved: boolean
  source_language: string
  target_language: string
}

export type TermBaseListResponse = {
  success: boolean
  client_id: string
  source_language_id: string
  target_language_id: string
  available_term_bases: TermBase[]
  count: number
}

export async function getTermBases(params: TermBaseListParams): Promise<TermBaseListResponse> {
  const queryParams = new URLSearchParams({
    client_id: String(params.client_id),
    source_language_id: String(params.source_language_id),
    target_language_id: String(params.target_language_id),
  })
  if (params.include_data) {
    queryParams.append('include_data', 'true')
  }
  return apiRequest(`/term-base/list/?${queryParams.toString()}`, 'GET')
}

export type TermBaseUpdateTermsPayload = {
  term_base_id: number
  src_header: string
  trg_header: string
  is_saved: boolean
}

export async function updateTermBaseTerms(payload: TermBaseUpdateTermsPayload): Promise<any> {
  return apiRequest('/term-base/update-terms/', 'PUT', payload)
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

// Upload Style Guide Files
export async function uploadStyleGuide(payload: StyleGuideUploadPayload): Promise<StyleGuideUploadResponse> {
  const formData = new FormData();
  
  // Append multiple files
  payload.files.forEach((file) => {
    formData.append('files', file);
  });
  
  // Append required parameters
  formData.append('client_id', payload.client_id.toString());
  formData.append('source_language_id', payload.source_language_id.toString());
  formData.append('target_language_id', payload.target_language_id.toString());
  
  console.log('Uploading style guide files:', {
    client_id: payload.client_id,
    source_language_id: payload.source_language_id,
    target_language_id: payload.target_language_id,
    file_count: payload.files.length,
    file_names: payload.files.map(f => f.name)
  });
  
  return apiRequest('/style-guide/upload/', 'POST', formData);
}

// Update Style Guide (Save Template)
export async function updateStyleGuide(styleGuideId: number, payload: StyleGuideUpdatePayload): Promise<StyleGuideUpdateResponse> {
  console.log('Updating style guide template:', {
    style_guide_id: styleGuideId,
    is_saved: payload.is_saved
  });
  
  return apiRequest(`/style-guide/update/${styleGuideId}/`, 'PUT', payload);
}

export async function getAiProviders(): Promise<AiProvidersResponse> {
  return apiRequest('/ai-providers/list/', 'GET');
}

export type AiModelsParams = {
  provider_name: string;
}

export type AiModel = {
  id: number;
  name: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export type AiModelsResponse = {
  status: string;
  message: string;
  data: {
    provider: {
      id: number;
      name: string;
      name_display: string;
      status: string;
    };
    models: {
      count: number;
      next: string | null;
      previous: string | null;
      results: AiModel[];
    };
  };
  meta: {
    timestamp: string;
    request_id: string;
  };
}

export async function getAiModels(params: AiModelsParams): Promise<AiModelsResponse> {
  const queryParams = new URLSearchParams({
    provider_name: params.provider_name,
  });
  
  console.log('Fetching AI models for provider:', params.provider_name);
  
  return apiRequest(`/ai-providers/models/?${queryParams.toString()}`, 'GET');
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

// TB Matches API
export type TbMatch = {
  source: string
  target: string
  score?: number
}

export type TbMatchesResponse = {
  success: boolean
  data: {
    job_id: number
    segment_id: string
    matches: TbMatch[]
  }
}

export async function getTbMatches(jobId: number, segmentId: string): Promise<TbMatchesResponse> {
  return apiRequest(`/term-base/matches/${jobId}/?segment_id=${segmentId}`, 'GET');
}

// AI Results API
export type AiResult = {
  id: number
  job: number
  segment_order: number
  ai_provider: number
  ai_model: number
  processing_status: string
  original_source: string
  original_target: string
  edited_target: string
  edited_target_html: string
  lqa_status?: string
  rationale?: string
  error_1_category?: string
  error_1_severity?: string
  error_2_category?: string
  error_2_severity?: string
  error_3_category?: string
  error_3_severity?: string
  feedback_error?: string
  created_at: string
  updated_at: string
  [key: string]: any
}

export type AiResultsResponse = {
  results: AiResult[]
  next: string | null
  previous: string | null
  count: number
  job_info: {
    id: number
    name: string
    status: string
    stages: string
  }
}

export async function getAiResults(jobId: number, url?: string): Promise<AiResultsResponse> {
  const endpoint = url || `/lqa/ai-results/${jobId}/`
  return apiRequest(endpoint, 'GET');
}

// LQA Accept API
export type LqaAcceptPayload = {
  ai_processing_result_id: number
  segment_id: number
  action: string
}

export type LqaAcceptResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function acceptLqaResult(jobId: number, payload: LqaAcceptPayload): Promise<LqaAcceptResponse> {
  return apiRequest(`/lqa/first-reviews/${jobId}/`, 'POST', payload);
}

// LQA Reject API
export type LqaRejectPayload = {
  ai_processing_result_id: number
  segment_id: number
  action: string
}

export type LqaRejectResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function rejectLqaResult(jobId: number, payload: LqaRejectPayload): Promise<LqaRejectResponse> {
  return apiRequest(`/lqa/first-reviews/${jobId}/`, 'POST', payload);
}

// LQA Edit API
export type LqaEditPayload = {
  ai_processing_result_id: number
  segment_id: number
  action: string // "edit"
  edited_target?: string
  rationale?: string
  error_1_category?: string
  error_1_severity?: string
  error_2_category?: string
  error_2_severity?: string
  error_3_category?: string
  error_3_severity?: string
}

export type LqaEditResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function editLqaResult(jobId: number, payload: LqaEditPayload): Promise<LqaEditResponse> {
  return apiRequest(`/lqa/first-reviews/${jobId}/`, 'POST', payload);
}