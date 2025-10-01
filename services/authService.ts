import { apiRequest } from './api'

export type LoginResponse = {
  access: string
  refresh: string
  // user: { email: string }
}

export type UserInfoResponse = {
  id: number
  email: string
  first_name: string | null
  last_name: string | null
  display_name: string
  role: string
  date_joined: string
  is_staff: boolean
}


// User Login
// This endpoint returns an access token and a refresh token
export async function login(email: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/token/', 'POST', { email, password })
}


// Fetch User Info
// This endpoint returns the user's email and role
export async function fetchUserInfo(token: string): Promise<UserInfoResponse> {
  const response = await apiRequest('/users/me/', 'GET', undefined, token) as any
  console.log('fetchUserInfo - Raw API response:', response)
  
  // Handle different response structures
  if (response.data) {
    console.log('fetchUserInfo - Using response.data:', response.data)
    return response.data as UserInfoResponse
  } else {
    console.log('fetchUserInfo - Using direct response:', response)
    return response as UserInfoResponse
  }
}


// User Logout
export async function logout(refresh: string, token: string): Promise<void> {
  return apiRequest('/logout/', 'POST', { refresh: refresh }, token)
}

// Setup Password API
export type PasswordSetupPayload = {
  token: string
  password: string
  confirm_password: string
}

export type PasswordSetupResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function setupPassword(payload: PasswordSetupPayload): Promise<PasswordSetupResponse> {
  try {
    const response = await apiRequest('/users/setup-password/', 'POST', payload) as any
    
    return {
      success: true,
      data: response,
      message: response.message || 'Password setup successfully'
    }
  } catch (error: any) {
    console.error('Error setting up password:', error)
    
    let errorMessage = 'Failed to set up password'
    if (error && typeof error === 'object') {
      if (error.message) {
        errorMessage = error.message
      } else if (error.status) {
        errorMessage = `API Error ${error.status}: ${error.payload?.detail || 'Unknown error'}`
      } else if (error.payload?.detail) {
        errorMessage = error.payload.detail
      }
    }
    
    return {
      success: false,
      message: errorMessage
    }
  }
}

// Forgot Password API
export type ForgotPasswordPayload = {
  email: string
}

export type ForgotPasswordResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function forgotPassword(payload: ForgotPasswordPayload): Promise<ForgotPasswordResponse> {
  try {
    const response = await apiRequest('/password/forgot/', 'POST', payload) as any
    
    return {
      success: true,
      data: response,
      message: response.message || 'Password reset link sent successfully'
    }
  } catch (error: any) {
    console.error('Error sending forgot password request:', error)
    
    let errorMessage = 'Failed to send password reset email'
    if (error && typeof error === 'object') {
      if (error.message) {
        errorMessage = error.message
      } else if (error.status) {
        errorMessage = `API Error ${error.status}: ${error.payload?.detail || 'Unknown error'}`
      } else if (error.payload?.detail) {
        errorMessage = error.payload.detail
      }
    }
    
    return {
      success: false,
      message: errorMessage
    }
  }
}

// Reset Password API
export type ResetPasswordPayload = {
  token: string
  new_password: string
}

export type ResetPasswordResponse = {
  success: boolean
  message?: string
  data?: any
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<ResetPasswordResponse> {
  try {
    const response = await apiRequest('/password/reset/', 'POST', payload) as any
    
    return {
      success: true,
      data: response,
      message: response.message || 'Password reset successfully'
    }
  } catch (error: any) {
    console.error('Error resetting password:', error)
    
    let errorMessage = 'Failed to reset password'
    if (error && typeof error === 'object') {
      if (error.message) {
        errorMessage = error.message
      } else if (error.status) {
        errorMessage = `API Error ${error.status}: ${error.payload?.detail || 'Unknown error'}`
      } else if (error.payload?.detail) {
        errorMessage = error.payload.detail
      }
    }
    
    return {
      success: false,
      message: errorMessage
    }
  }
}