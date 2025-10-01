'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { resetPassword } from '@/services/authService'

export default function ResetPasswordPage() {
  const router = useRouter()
  const params = useSearchParams()
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return toast.error('Invalid or missing token')
    if (password.length < 8) return toast.error('Password must be at least 8 characters')
    if (password !== confirm) return toast.error('Passwords do not match')
    setLoading(true)
    try {
      const response = await resetPassword({ token, new_password: password })
      
      if (response.success) {
        toast.success(response.message || 'Password reset successful. Please sign in.')
        setTimeout(() => {
          router.push('/login')
        }, 1500)
      } else {
        toast.error(response.message || 'Failed to reset password')
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to reset password')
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
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/login.jpg)' }}
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-600 opacity-60" />
          {/* Content */}
          <div className="max-w-xl relative z-10">
            <h2 className="text-4xl font-bold mb-6">Set your new password</h2>
            <p className="text-lg mb-8 text-green-50">Choose a strong password to keep your account secure.</p>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                <span className="material-icons-round text-3xl mb-2">lock</span>
                <h3 className="font-semibold mb-1">Security</h3>
                <p className="text-sm text-green-50">Passwords are encrypted and securely stored</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                <span className="material-icons-round text-3xl mb-2">verified_user</span>
                <h3 className="font-semibold mb-1">Privacy</h3>
                <p className="text-sm text-green-50">We never share your personal information</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md">
            <div className="bg-white shadow-2xl rounded-2xl p-8 space-y-8">
              {/* Mobile header */}
              <div className="md:hidden text-center mb-8">
                <h2 className="text-3xl font-bold text-green-600 mb-2">Reset Password</h2>
                <p className="text-gray-500">Enter and confirm your new password</p>
              </div>

              {/* Desktop header */}
              <div className="hidden md:block text-center mb-8">
                <h1 className="text-3xl font-bold text-green-600 mb-2">Reset Password</h1>
                <p className="text-gray-500">Set a strong password for your account</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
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
                      onChange={(e) => setPassword(e.target.value)}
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
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="Confirm your password"
                      minLength={8}
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading || !password || !confirm} className="w-full bg-green-600 hover:bg-green-700">
                  {loading ? 'Saving...' : 'Reset password'}
                </Button>
              </form>

              <div className="text-center">
                <button onClick={() => router.push('/login')} className="text-green-600 hover:text-green-700 font-medium text-sm transition-colors">
                  ← Back to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  )
}


