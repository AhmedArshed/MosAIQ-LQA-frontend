import { apiRequest } from './api'

import {
    UserListResponse,
    UserStatsResponse,
    ManagerUserPayload,
    ManagerUserCreateResponse,
    ClientUserPayload,
    ClientUserCreateResponse,
    VendorUserPayload,
    VendorUserCreateResponse,
    UserRegisterPayload,
    UserRegisterResponse
} from '@/types/user.types'

export type GlobalUserCreatePayload = {
  name: string
  email: string
  role: "project_manager" | "client" | "translator" | "reviewer" | "admin" | "linguist"
}

export type GlobalUserCreateResponse = {
  id: number
  email: string
  name: string
  role: string
  is_active: boolean
  date_joined: string
}

export async function getUsers(): Promise<UserListResponse> {
  return apiRequest('/users/list/', 'GET')
}

export async function getUsersByClient(clientId: number): Promise<UserListResponse> {
  return apiRequest(`/users/list/?client_id=${clientId}`, 'GET')
}

export async function getUserStats(): Promise<UserStatsResponse> {
  return apiRequest('/users/stats/', 'GET')
}

export async function createUser(userData: UserRegisterPayload): Promise<UserRegisterResponse> {
  return apiRequest('/users/invite/', 'POST', userData)
}

export async function createUserGlobal(userData: GlobalUserCreatePayload): Promise<GlobalUserCreateResponse> {
  return apiRequest('/users/create/', 'POST', userData)
}

export async function updateUser(userId: number, userData: GlobalUserCreatePayload): Promise<GlobalUserCreateResponse> {
  return apiRequest(`/users/update/${userId}/`, 'PUT', userData)
}

export async function deleteUser(userId: number): Promise<void> {
  return apiRequest(`/users/delete/${userId}/`, 'DELETE')
}

export async function createManagerUser(userData: ManagerUserPayload): Promise<ManagerUserCreateResponse> {
  return apiRequest('/users/register/', 'POST', userData)
}

export async function createClientUser(userData: ClientUserPayload): Promise<ClientUserCreateResponse> {
  return apiRequest('/clients/register/', 'POST', userData)
}

export async function createVendorUser(userData: VendorUserPayload): Promise<VendorUserCreateResponse> {
  return apiRequest('/vendors/create/', 'POST', userData)
} 

export async function resendInvitation(userId: number): Promise<{ status: string; message?: string }> {
  return apiRequest('/users/resend-invitation/', 'POST', { user_id: userId })
}