// const API_BASE_URL = 'http://localhost:8000/api'


import { store } from '@/store'


const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://92.113.29.216:8010') + '/api'


export async function apiRequest<T>(
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  data?: any,
  token?: string
): Promise<T> {

  const customToken =
    token ||
    store.getState().auth.token // 🔥 Get token directly from Redux store

  try {
    const isFormData = typeof window !== 'undefined' && data instanceof FormData;
    const headers: Record<string, string> = {
      ...(customToken && { Authorization: `Bearer ${customToken}` }),
    };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const isAbsolute = /^https?:\/\//i.test(url)
    const finalUrl = isAbsolute ? url : `${API_BASE_URL}${url}`
    const res = await fetch(finalUrl, {
      method,
      credentials : 'include', // Include cookies in the request
      headers,
      body: data ? (isFormData ? data : JSON.stringify(data)) : undefined,
    })

    if (!res.ok) {
      
      // return res.json().then((error: any) => {
      //   throw new Error(error.message || 'API Error')
      // })

      const error = await res.json().catch(() => ({}))
      
      // Handle Django REST Framework error format
      let errorMessage = 'API Error'
      if (error.detail) {
        errorMessage = error.detail
      } else if (error.message) {
        errorMessage = error.message
      } else if (error.non_field_errors && Array.isArray(error.non_field_errors)) {
        errorMessage = error.non_field_errors[0]
      } else if (typeof error === 'string') {
        errorMessage = error
      }
      
      throw {
        message: errorMessage,
        status: res.status,
        payload: error,
        type: 'API_ERROR'
      }
    }

    return res.json()
  } catch (error: any) {
    // Handle network errors (offline, timeout, connection refused, etc.)
    if (error.type === 'API_ERROR') {
      // Re-throw API errors as-is
      throw error
    }

    // Handle fetch network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw {
        message: 'Unable to connect to server. Please check your internet connection.',
        status: 0,
        payload: null,
        type: 'NETWORK_ERROR'
      }
    }

    // Handle other network-related errors
    throw {
      message: error.message || 'Network error occurred. Please try again.',
      status: 0,
      payload: error,
      type: 'NETWORK_ERROR'
    }
  }
}

// Blob download helper that includes the same auth/headers behavior
export async function apiRequestBlob(
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  data?: any,
  token?: string
): Promise<Blob> {
  const customToken =
    token ||
    store.getState().auth.token

  const isFormData = typeof window !== 'undefined' && data instanceof FormData;
  const headers: Record<string, string> = {
    ...(customToken && { Authorization: `Bearer ${customToken}` }),
  };
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const isAbsolute = /^https?:\/\//i.test(url)
  const finalUrl = isAbsolute ? url : `${API_BASE_URL}${url}`
  const res = await fetch(finalUrl, {
    method,
    credentials: 'include',
    headers,
    body: data ? (isFormData ? data : JSON.stringify(data)) : undefined,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || 'API Error')
  }
  return res.blob()
}
