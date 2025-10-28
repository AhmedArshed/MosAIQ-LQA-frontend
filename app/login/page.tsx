'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { loginSuccess, hydrateAuth } from '@/store/features/auth/authSlice'
import { login, fetchUserInfo } from '@/services/authService'
import { toast } from 'sonner'
import { getUserFriendlyMessage, isNetworkError, getRetryMessage } from '@/lib/errorUtils'

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // Clear error when user starts typing
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value)
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
  }

  // Ensure hydration from localStorage on mount (supports refresh/new tabs)
  useEffect(() => {
    dispatch(hydrateAuth())
  }, [dispatch])

  // Redirect if user is already authenticated
  const user = useAppSelector((state) => state.auth.user)
  useEffect(() => {
    if (isAuthenticated && user) {
      const userRole = String(user.role || '').toLowerCase()
      if (userRole === 'project_manager' || userRole === 'admin') {
        router.push('/projects')
      } else {
        router.push('/dashboard')
      }
    }
  }, [isAuthenticated, user, router])

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)
  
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
          is_staff: user.is_staff,
          client_id: user.client_id
        }
        console.log('Login - Prepared user data for Redux:', userData)
        
        dispatch(loginSuccess({
          token: tokens.access,
          user: userData,
          refreshToken: tokens.refresh
        }))
  
        // Show success toast
        toast.success('Logged in successfully')
  
        // Navigate after a brief delay to show the success message
        setTimeout(() => {
          const userRole = String(userData.role || '').toLowerCase()
          if (userRole === 'project_manager' || userRole === 'admin') {
            router.push('/projects')
          } else {
            router.push('/dashboard')
          }
        }, 1000)
        
      } catch (err: any) {
        const errorMessage = getUserFriendlyMessage(err)
        const retryMessage = getRetryMessage(err)
        
        if (isNetworkError(err)) {
          toast.error(`Unable to connect to server. ${retryMessage}`)
        } else {
          toast.error(errorMessage)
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
      <div className="relative min-h-screen flex flex-col md:flex-row bg-white">
        {/* Subtle green gradient over whole screen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-50 via-green-50 to-transparent opacity-60" />
        {/* Left side - Intro (white background) */}
        <div className="hidden md:flex md:w-1/2 relative z-10 p-12 text-gray-900 items-center justify-center overflow-hidden bg-transparent">
          {/* Content */}
          <div className="max-w-xl relative z-10 text-center">
              {/* Logo just above welcome text */}
              <div className="mb-5 flex justify-center">
                <img src="/logo.png" alt="MosAIQ" width={120} height={120} className="w-[120px] h-[120px] object-contain" />
              </div>
              <h2 className="text-4xl font-bold mb-4">Welcome to MosAIQ LQA</h2>
              <p className="text-base mb-8 text-gray-700">
                Your comprehensive platform for Language Quality Assurance. Streamline your workflow and ensure perfect translations every time.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-lg">
                  <span className="material-icons-round text-3xl mb-2 text-gray-800">gps_fixed</span>
                  <h3 className="font-semibold mb-1 text-gray-900">Precision</h3>
                  <p className="text-sm text-gray-600">Achieve the highest quality standards in language translation</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-lg">
                  <span className="material-icons-round text-3xl mb-2 text-gray-800">bolt</span>
                  <h3 className="font-semibold mb-1 text-gray-900">Efficiency</h3>
                  <p className="text-sm text-gray-600">Streamline your workflow with our intelligent tools</p>
                </div>
              </div>
            </div>
        </div>

        {/* Right side - Login form */}
        <div className="relative z-10 flex-1 flex items-center justify-center p-8 bg-transparent">
          <div className="w-full max-w-md">
            <div className="bg-white shadow-lg rounded-2xl p-8 space-y-8">
              {/* Logo and welcome text for mobile */}
              <div className="md:hidden text-center mb-8">
                <div className="mb-4 flex justify-center">
                  <img src="/logo.png" alt="MosAIQ" width={120} height={120} className="w-[120px] h-[120px] object-contain" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                <p className="text-gray-600">Sign in to continue your work</p>
              </div>

              {/* Logo for desktop */}
              <div className="hidden md:block text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Sign In</h1>
              </div>

              {/* Microsoft SSO section */}
              <div className="space-y-3">
                <p className="text-center text-sm text-gray-500">For Argos employees</p>
                <button
                  type="button"
                  onClick={() => toast.info('Redirecting to Microsoft sign-in...')}
                  className="w-full border border-gray-200 hover:border-gray-300 rounded-lg h-10 flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {/* Microsoft logo */}
                  <span className="inline-flex -ml-1">
                    <svg width="18" height="18" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg">
                      <rect width="10" height="10" x="1" y="1" fill="#F35325"/>
                      <rect width="10" height="10" x="12" y="1" fill="#81BC06"/>
                      <rect width="10" height="10" x="1" y="12" fill="#05A6F0"/>
                      <rect width="10" height="10" x="12" y="12" fill="#FFBA08"/>
                    </svg>
                  </span>
                  <span className="text-sm font-medium">Sign in with Microsoft</span>
                </button>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-xs text-gray-400">Or continue with email</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                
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
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-90 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <div className="relative">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <span>Signing In...</span>
                      </div>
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
