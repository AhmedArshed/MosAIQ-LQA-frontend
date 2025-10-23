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

export async function getUsers(searchQuery?: string): Promise<UserListResponse> {
  const url = searchQuery ? `/users/list/?search=${encodeURIComponent(searchQuery)}` : '/users/list/'
  return apiRequest(url, 'GET')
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

// Delete user (alias) for /users/delete/{user_id}/ if different
export async function deleteUserById(userId: number): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await apiRequest(`/users/delete/${userId}/`, 'DELETE') as any
    return { success: true, message: res?.message || 'User deleted successfully' }
  } catch (error: any) {
    const message = error?.message || error?.payload?.detail || 'Failed to delete user'
    return { success: false, message }
  }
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

// Bulk delete users via DELETE /users/bulk-delete/
export interface BulkDeleteUsersResponse {
  success: boolean
  message?: string
  data?: {
    deleted?: number[]
    failed?: Array<{ id: number; error: string }>
  } | any
}

export async function bulkDeleteUsers(userIds: number[]): Promise<BulkDeleteUsersResponse> {
  try {
    const res = await apiRequest('/users/bulk-delete/', 'DELETE', { user_ids: userIds }) as any
    return { success: true, data: res, message: res?.message || 'Users deleted successfully' }
  } catch (error: any) {
    const message = error?.message || error?.payload?.detail || 'Failed to bulk delete users'
    return { success: false, message }
  }
}