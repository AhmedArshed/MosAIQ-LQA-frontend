import { apiRequest } from './api'


export type ClientUser = {
  id: number
  email: string
  display_name: string
  is_active: boolean
}

export type Client = {
    id: number
    display_name: string
    industry: string
    email : string
    status?: "active" | "inactive"
    created_at?: string
    updated_at?: string
    project_count?: number
    user_info: ClientUser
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
  data : {
    overview: ClientStatsOverview;
  projects: ClientStatsProjects;
  insights: ClientStatsInsights;
  top_clients: TopClient[];
  }
};

export type ClientResponse = {
  data: Client[];
}


export async function getClients(): Promise<ClientResponse> {
  return apiRequest('/clients/list', 'GET')
}



export async function getClientStats(): Promise<ClientStatsResponse> {
  return apiRequest('/clients/stats', 'GET');
}




// export async function getClient(id: number): Promise<Client> {
//   return apiRequest(`/clients/${id}`, 'GET')
// }

// export async function createClient(clientData: Partial<Client>): Promise<Client> {
//   return apiRequest('/clients', 'POST', clientData)
// }

// export async function updateClient(id: number, clientData: Partial<Client>): Promise<Client> {
//   return apiRequest(`/clients/${id}`, 'PUT', clientData)
// }

// export async function deleteClient(id: number): Promise<void> {
//   return apiRequest(`/clients/${id}`, 'DELETE')
// }
