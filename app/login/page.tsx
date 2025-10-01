'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { loginSuccess, hydrateAuth } from '@/store/features/auth/authSlice'
import { login, fetchUserInfo } from '@/services/authService'
import { CustomToaster, errorNotify } from '@/components/CustomToaster'
import { toast } from 'sonner'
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

  // Ensure hydration from localStorage on mount (supports refresh/new tabs)
  useEffect(() => {
    dispatch(hydrateAuth())
  }, [dispatch])

  // Redirect if user is already authenticated
  const user = useAppSelector((state) => state.auth.user)
  useEffect(() => {
    if (isAuthenticated && user) {
      // Don't redirect PM/Admin to dashboard, go to projects instead
      const userRole = String(user.role || '').toLowerCase()
      if (userRole === 'project_manager' || userRole === 'admin') {
        router.push('/projects')
      } else {
        router.push('/dashboard')
      }
    }
  }, [isAuthenticated, user, router])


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
        console.log('Login - Fetched user info:', user)
  
        // Step 4: Update Redux state
        const userData = {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          display_name: user.display_name,
          role: user.role,
          date_joined: user.date_joined,
          is_staff: user.is_staff
        }
        console.log('Login - Prepared user data for Redux:', userData)
        
        dispatch(loginSuccess({
          token: tokens.access,
          user: userData,
          refreshToken: tokens.refresh
        }))
  
        // Show success toast consistent with linguist flows
        toast.success('Logged in successfully')
  
        // Step 5: Navigate after a brief delay to show the success message
        setTimeout(() => {
          // Don't redirect PM/Admin to dashboard, go to projects instead
          const userRole = String(userData.role || '').toLowerCase()
          if (userRole === 'project_manager' || userRole === 'admin') {
            router.push('/projects')
          } else {
            router.push('/dashboard')
          }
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
      <div className="min-h-screen flex flex-col md:flex-row">
        {/* Left side - Decorative */}
        <div className="hidden md:flex md:w-1/2 relative p-12 text-white items-center justify-center overflow-hidden">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/login.jpg)' }}
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-600 opacity-60" />
          {/* Content */}
          <div className="max-w-xl relative z-10">
              <h2 className="text-4xl font-bold mb-6">Welcome to MosAIQ LQA</h2>
              <p className="text-lg mb-8 text-green-50">
                Your comprehensive platform for Language Quality Assurance. Streamline your workflow and ensure perfect translations every time.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                  <span className="material-icons-round text-3xl mb-2">gps_fixed</span>
                  <h3 className="font-semibold mb-1">Precision</h3>
                  <p className="text-sm text-green-50">Achieve the highest quality standards in language translation</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                  <span className="material-icons-round text-3xl mb-2">bolt</span>
                  <h3 className="font-semibold mb-1">Efficiency</h3>
                  <p className="text-sm text-green-50">Streamline your workflow with our intelligent tools</p>
                </div>
              </div>
            </div>
        </div>

        {/* Right side - Login form */}
        <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md">
            <div className="bg-white shadow-2xl rounded-2xl p-8 space-y-8">
              {/* Logo and welcome text for mobile */}
              <div className="md:hidden text-center mb-8">
                <h2 className="text-3xl font-bold text-green-600 mb-2">Welcome Back</h2>
                <p className="text-gray-500">Sign in to continue your work</p>
              </div>

              {/* Logo for desktop */}
              <div className="hidden md:block text-center mb-8">
                <h1 className="text-3xl font-bold text-green-600 mb-2">Sign In</h1>
                <p className="text-gray-500">Access your dashboard</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm animate-shake">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    </div>
                    <input
                      type="email"
                      required
                      disabled={loading}
                      value={email}
                      onChange={handleEmailChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="password"
                      required
                      disabled={loading}
                      value={password}
                      onChange={handlePasswordChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-90 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
                <div className="mt-3 flex justify-end">
                  <a href="/forgot-password" className="text-sm text-green-600 hover:text-green-700 hover:underline">Forgot password?</a>
                </div>
              </form>
            </div>

            <p className="text-center text-xs text-gray-400 mt-8">
              © {new Date().getFullYear()} MosAIQ LQA. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
