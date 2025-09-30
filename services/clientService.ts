import { apiRequest } from './api'

export type ClientUser = {
  id: number
  email: string
  full_name?: string | null
  name?: string | null
  is_active: boolean
  date_joined?: string
  invitation_status?: string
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

export type ClientUsersListResponse = {
  count: number
  next: string | null
  previous: string | null
  results: ClientUser[]
}

export type CreateClientUserPayload = {
  email: string
  client: number
  full_name?: string | null
  is_active?: boolean
}

export type UpdateClientUserPayload = Partial<{
  full_name: string | null
  is_active: boolean
}>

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

// Get users for a specific client
export async function getClientUsers(clientId: number): Promise<ClientUsersListResponse> {
  return apiRequest(`/clients/${clientId}/users/`, 'GET')
}

// Create a new user for a client
export async function createClientUser(payload: CreateClientUserPayload): Promise<any> {
  return apiRequest('/clients/users/create/', 'POST', payload)
}

// Get a single client user
export async function getClientUser(customerUserId: number): Promise<{ data: ClientUser }> {
  return apiRequest(`/clients/users/delete/${customerUserId}/`, 'GET')
}

// Update a client user (PATCH)
export async function updateClientUser(customerUserId: number, payload: UpdateClientUserPayload): Promise<any> {
  return apiRequest(`/clients/users/update/${customerUserId}/`, 'PATCH', payload)
}

// Delete a client user
export async function deleteClientUser(customerUserId: number): Promise<void> {
  return apiRequest(`/clients/users/delete/${customerUserId}/`, 'DELETE')
}

export async function resendClientUserInvitation(customerUserId: number): Promise<{ status: string; message?: string }> {
  return apiRequest('/clients/users/resend-invitation/', 'POST', { customer_user_id: customerUserId })
}
