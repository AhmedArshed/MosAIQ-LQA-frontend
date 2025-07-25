'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { loginSuccess } from '@/store/features/auth/authSlice'
import { login, fetchUserInfo } from '@/services/authService'
import { CustomToaster, errorNotify, successNotify } from '@/components/CustomToaster'
import { getUserFriendlyMessage, isNetworkError, getRetryMessage } from '@/lib/errorUtils'

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Clear error when user starts typing
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value)
    if (error) setError('')
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
    if (error) setError('')
  }

  // Redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/projects') // or wherever you want to redirect
    }
  }, [isAuthenticated, router])


  // const handleLogin = async (e: React.FormEvent) => {
  //   e.preventDefault()

  //   try {
  //     const data = await login(email, password)
  //     dispatch(loginSuccess({
  //       token: data.access,
  //       user: { email: "" }
  //     }))
  //     router.push('/admin')
  //   } catch (err: any) {
  //     setError(err.message || 'Login failed')
  //   }
  // }

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)
      setError('')
  
      try {
        // Step 1: Login → get tokens
        const tokens = await login(email, password)
  
        // Step 2: Fetch user info with access token
        const user = await fetchUserInfo(tokens.access)
  
        // Step 4: Update Redux state
        dispatch(loginSuccess({
          token: tokens.access,
          user: {
            email: user.email,
            role: user.role
          },
          refreshToken: tokens.refresh
        }))
  
        // Show success message
        successNotify('Login successful! Welcome back.')
  
        // Step 5: Navigate after a brief delay to show the success message
        setTimeout(() => {
          router.push('/projects')
        }, 1000)
        
      } catch (err: any) {
        // console.error('Login error:', err)
        
        // Use our error handling utilities for user-friendly messages
        const errorMessage = getUserFriendlyMessage(err)
        const retryMessage = getRetryMessage(err)
        
        // Set local error state for form display
        setError(errorMessage)
        
        // Show error toast with more detailed message
        if (isNetworkError(err)) {
          errorNotify(`Unable to connect to server. ${retryMessage}`)
        } else {
          errorNotify(errorMessage)
        }
      } finally {
        setLoading(false)
      }
    }

  // Don't render login form if user is already authenticated
  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <CustomToaster />
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8">
          <h1 className="text-2xl font-bold text-green-600 text-center mb-2">MosAIQ LQA</h1>
          <p className="text-gray-500 text-sm text-center mb-6">Sign in to access your dashboard</p>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                disabled={loading}
                value={email}
                onChange={handleEmailChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={handlePasswordChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white font-semibold py-2 rounded-md hover:bg-green-700 transition disabled:bg-green-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            © {new Date().getFullYear()} MosAIQ LQA. All rights reserved.
          </p>
        </div>
      </div>
    </>
  )
}
