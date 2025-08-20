import { apiRequest } from './api'

export type LoginResponse = {
  access: string
  refresh: string
  // user: { email: string }
}

export type UserInfoResponse = {
  email: string
  role: string
}


// User Login
// This endpoint returns an access token and a refresh token
export async function login(email: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/token/', 'POST', { email, password })
}


// Fetch User Info
// This endpoint returns the user's email and role
export async function fetchUserInfo(token: string): Promise<UserInfoResponse> {
  return apiRequest('/users/me/', 'GET', undefined, token)
}


// User Logout
export async function logout(refresh: string, token: string): Promise<void> {
  return apiRequest('/logout/', 'POST', { refresh: refresh }, token)
}