import { apiRequest } from './api'

export type ClientUser = {
  id: number
  email: string
  display_name: string
  is_active: boolean
}

export type Client = {
  id: number
  name: string
  domain?: string
  status?: "active" | "inactive"
  created_at?: string
  updated_at?: string
  project_count?: number
  user_info?: ClientUser
}

export type CreateClientPayload = {
  name: string
}

export type UpdateClientPayload = {
  name: string
}

export type ClientStatsOverview = {
  total_clients: number;
  active_clients: number;
  inactive_clients: number;
};

export type ClientStatsProjects = {
  total_projects: number;
  active_projects: number;
  completed_projects: number;
  pending_projects: number;
};

export type ClientStatsInsights = {
  average_projects_per_client: number;
  clients_with_projects: number;
  clients_without_projects: number;
  client_engagement_rate: number;
};

export type TopClient = {
  id: number;
  user_email: string;
  industry: string;
  project_count: number;
};

export type ClientStatsResponse = {
  data: {
    overview: ClientStatsOverview;
    projects: ClientStatsProjects;
    insights: ClientStatsInsights;
    top_clients: TopClient[];
  }
};

export type ClientResponse = {
  data: Client[];
}

export type ClientDetailResponse = {
  data: Client;
}

// Get all clients
export async function getClients(): Promise<ClientResponse> {
  return apiRequest('/clients/list/', 'GET')
}

// Get client statistics
export async function getClientStats(): Promise<ClientStatsResponse> {
  return apiRequest('/clients/stats/', 'GET');
}

// Get single client by ID
export async function getClient(id: number): Promise<ClientDetailResponse> {
  return apiRequest(`/clients/${id}/`, 'GET')
}

// Create new client
export async function createClient(clientData: CreateClientPayload): Promise<ClientDetailResponse> {
  return apiRequest('/clients/create/', 'POST', clientData)
}

// Update client
export async function updateClient(id: number, clientData: UpdateClientPayload): Promise<ClientDetailResponse> {
  return apiRequest(`/clients/${id}/`, 'PUT', clientData)
}

// Delete client
export async function deleteClient(id: number): Promise<void> {
  return apiRequest(`/clients/${id}/`, 'DELETE')
}
