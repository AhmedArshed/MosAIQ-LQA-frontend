import { apiRequest } from './api'

import {
    UserListResponse,
    UserStatsResponse,
    ManagerUserPayload,
    ManagerUserCreateResponse,
    ClientUserPayload,
    ClientUserCreateResponse,
    VendorUserPayload,
    VendorUserCreateResponse
} from '@/types/user.types'


export async function getUsers(): Promise<UserListResponse> {
  return apiRequest('/users/list', 'GET')
}


export async function getUserStats(): Promise<UserStatsResponse> {
  return apiRequest('/users/stats', 'GET')
}



export async function createManagerUser(userData: ManagerUserPayload): Promise<ManagerUserCreateResponse> {
  return apiRequest('/users/register/', 'POST', userData)
}

export async function createClientUser(userData: ClientUserPayload): Promise<ClientUserCreateResponse> {
  return apiRequest('/clients/register/', 'POST', userData)
}


export async function createVendorUser(userData: VendorUserPayload): Promise<VendorUserCreateResponse> {
  return apiRequest('/vendors/create', 'POST', userData)
}





// export 