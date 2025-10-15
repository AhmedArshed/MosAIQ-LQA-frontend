'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { getUserFriendlyMessage, isNetworkError, getRetryMessage } from '@/lib/errorUtils'
import { setupPassword, PasswordSetupPayload, login, fetchUserInfo } from '@/services/authService'
import { useAppDispatch } from '@/store/hooks'
import { loginSuccess } from '@/store/features/auth/authSlice'

export default function SetupPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useAppDispatch()
  
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState<string | null>(null)

  // Extract token from URL parameters
  useEffect(() => {
    const tokenParam = searchParams.get('token')
    if (tokenParam) {
      setToken(tokenParam)
    } else {
      setError('Invalid or missing invitation token')
    }
  }, [searchParams])

  // Clear error when user starts typing
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
    if (error) setError('')
  }

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(e.target.value)
    if (error) setError('')
  }

  const handleSetupPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Check if token is available
    if (!token) {
      setError('Invalid or missing invitation token')
      setLoading(false)
      return
    }

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate password strength
    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      setLoading(false)
      return
    }

    try {
      const payload: PasswordSetupPayload = {
        token: token,
        password: password,
        confirm_password: confirmPassword
      }

      const response = await setupPassword(payload)
      
      if (response.success) {
        toast.success('Password setup successfully', {
          description: 'Logging you in...',
          duration: 1500,
        })

        // Attempt auto-login using the same email/password implicitly is not possible without email here.
        // If backend returns tokens on setup success, prefer those; otherwise, redirect to login fallback.
        const tokens = response.data?.tokens || null
        if (tokens?.access && tokens?.refresh) {
          try {
            const user = await fetchUserInfo(tokens.access)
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
            dispatch(loginSuccess({ token: tokens.access, user: userData, refreshToken: tokens.refresh }))
            router.push('/dashboard')
            return
          } catch {}
        }

        // Fallback if tokens are not provided: send user to login
        router.push('/login')
      } else {
        setError(response.message || 'Failed to set up password')
        if (response.message) {
          toast.error(response.message)
        }
      }
      
    } catch (err: any) {
      // Use same error handling as login
      const errorMessage = getUserFriendlyMessage(err)
      const retryMessage = getRetryMessage(err)
      
      setError(errorMessage)
      
      if (isNetworkError(err)) {
        toast.error(`Unable to connect to server. ${retryMessage}`)
      } else {
        toast.error(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
      <div className="min-h-screen flex flex-col md:flex-row">
        {/* Left side - Decorative */}
        <div className="hidden md:flex md:w-1/2 relative p-12 text-white items-center justify-center overflow-hidden">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/logo.png)' }}
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-600 opacity-40" />
          {/* Content */}
          <div className="max-w-xl relative z-10">
              <h2 className="text-4xl font-bold mb-6">Setup Your Password</h2>
              <p className="text-lg mb-8 text-green-50">
                Create a secure password to access your MosAIQ LQA account. Choose a strong password to protect your translation projects.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                  <span className="material-icons-round text-3xl mb-2">security</span>
                  <h3 className="font-semibold mb-1">Security</h3>
                  <p className="text-sm text-green-50">Your data is protected with enterprise-grade security</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                  <span className="material-icons-round text-3xl mb-2">verified_user</span>
                  <h3 className="font-semibold mb-1">Privacy</h3>
                  <p className="text-sm text-green-50">We never share your personal information</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                  <span className="material-icons-round text-3xl mb-2">lock</span>
                  <h3 className="font-semibold mb-1">Encryption</h3>
                  <p className="text-sm text-green-50">All passwords are encrypted and securely stored</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                  <span className="material-icons-round text-3xl mb-2">support_agent</span>
                  <h3 className="font-semibold mb-1">Support</h3>
                  <p className="text-sm text-green-50">24/7 support for all your translation needs</p>
                </div>
              </div>
            </div>
        </div>

        {/* Right side - Setup password form */}
        <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md">
            <div className="bg-white shadow-2xl rounded-2xl p-8 space-y-8">
              {/* Logo and welcome text for mobile */}
              <div className="md:hidden text-center mb-8">
                <h2 className="text-3xl font-bold text-green-600 mb-2">Setup Password</h2>
                <p className="text-gray-500">Create a secure password for your account</p>
              </div>

              {/* Logo for desktop */}
              <div className="hidden md:block text-center mb-8">
                <h1 className="text-3xl font-bold text-green-600 mb-2">Setup Password</h1>
                <p className="text-gray-500">Create your secure password</p>
              </div>

              <form onSubmit={handleSetupPassword} className="space-y-6">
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
                  <label className="block text-sm font-medium text-gray-700">New Password</label>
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
                      placeholder="Enter your new password"
                      minLength={8}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Password must be at least 8 characters long</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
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
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="Confirm your password"
                      minLength={8}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !password || !confirmPassword}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Setting up password...
                    </div>
                  ) : (
                    'Setup Password'
                  )}
                </button>
              </form>

              <div className="text-center">
                <button
                  onClick={() => router.push('/login')}
                  className="text-green-600 hover:text-green-700 font-medium text-sm transition-colors"
                >
                  ← Back to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  )
}
