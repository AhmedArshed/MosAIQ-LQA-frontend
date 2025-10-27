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
  full_name?: string | null
  client: number
}

export type UpdateClientUserPayload = Partial<{
  full_name: string | null
  is_active: boolean
}>

// Get all clients
export async function getClients(searchQuery?: string): Promise<ClientResponse> {
  const url = searchQuery ? `/clients/list/?search=${encodeURIComponent(searchQuery)}` : '/clients/list/'
  return apiRequest(url, 'GET')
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

// Bulk delete clients
export interface BulkDeleteClientsResponse {
  success: boolean
  message?: string
  data?: {
    deleted?: number[]
    failed?: Array<{ id: number; error: string }>
  } | any
}

export async function bulkDeleteClients(clientIds: number[]): Promise<BulkDeleteClientsResponse> {
  try {
    const res = await apiRequest('/clients/bulk-delete/', 'DELETE', { client_ids: clientIds }) as any
    return { success: true, data: res, message: res?.message || 'Clients deleted successfully' }
  } catch (error: any) {
    const message = error?.message || error?.payload?.detail || 'Failed to bulk delete clients'
    return { success: false, message }
  }
}

// Get users for a specific client
export async function getClientUsers(clientId: number): Promise<ClientUsersListResponse> {
  return apiRequest(`/clients/${clientId}/users/`, 'GET')
}

// Create a new user for a client
export async function createClientUser(clientId: number, payload: CreateClientUserPayload): Promise<any> {
  return apiRequest(`/clients/users/create/`, 'POST', payload)
}

// Get a single client user
export async function getClientUser(customerUserId: number): Promise<{ data: ClientUser }> {
  return apiRequest(`/clients/users/delete/${customerUserId}/`, 'GET')
}

// Update a client user (PATCH)
export async function updateClientUser(clientId: number, customerUserId: number, payload: UpdateClientUserPayload): Promise<any> {
  return apiRequest(`/clients/users/update/${customerUserId}/`, 'PUT', payload)
}

// Delete a client user
export async function deleteClientUser(clientId: number, customerUserId: number): Promise<void> {
  return apiRequest(`/clients/users/delete/${customerUserId}/`, 'DELETE')
}

// Bulk delete client users
export interface BulkDeleteClientUsersResponse {
  success: boolean
  message?: string
  data?: {
    deleted?: number[]
    failed?: Array<{ id: number; error: string }>
  } | any
}

export async function bulkDeleteClientUsers(userIds: number[]): Promise<BulkDeleteClientUsersResponse> {
  try {
    // Backend expects `customer_user_ids` per error message
    const res = await apiRequest('/clients/users/bulk-delete/', 'DELETE', { customer_user_ids: userIds }) as any
    return { success: true, data: res, message: res?.message || 'Client users deleted successfully' }
  } catch (error: any) {
    const message = error?.message || error?.payload?.detail || 'Failed to bulk delete client users'
    return { success: false, message }
  }
}

export async function resendClientUserInvitation(customerUserId: number): Promise<{ status: string; message?: string }> {
  return apiRequest('/clients/users/resend-invitation/', 'POST', { customer_user_id: customerUserId })
}

// Client User Setup Password
export type ClientUserPasswordSetupPayload = {
  token: string
  password: string
  confirm_password: string
}

export type ClientUserPasswordSetupResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function setupClientUserPassword(payload: ClientUserPasswordSetupPayload): Promise<ClientUserPasswordSetupResponse> {
  try {
    const response = await apiRequest('/clients/users/set-password/', 'POST', payload) as any
    
    return {
      success: true,
      message: response?.message || 'Password setup successfully',
      data: response
    }
  } catch (error: any) {
    const message = error?.message || error?.payload?.detail || 'Failed to setup password'
    return {
      success: false,
      message
    }
  }
}

// Get current client user's client info
export type CurrentClientUserResponse = {
  client_id: number
  client_name?: string
  user_id?: number
  email?: string
}

export async function getCurrentClientInfo(): Promise<CurrentClientUserResponse> {
  // First try to get from the user's own client endpoint
  try {
    const response = await apiRequest('/clients/my-client/', 'GET') as any
    return {
      client_id: response.client_id || response.id,
      client_name: response.client_name || response.name,
      user_id: response.user_id,
      email: response.email
    }
  } catch (error) {
    // Fallback: Get clients list and find the one this user belongs to
    const clients = await apiRequest('/clients/', 'GET') as any
    const clientsList = Array.isArray(clients) ? clients : clients?.data || []
    
    // For client users, they should only have access to one client
    if (clientsList.length > 0) {
      return {
        client_id: clientsList[0].id,
        client_name: clientsList[0].name
      }
    }
    
    throw new Error('No client found for this user')
  }
}
