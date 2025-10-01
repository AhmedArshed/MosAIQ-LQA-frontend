'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { forgotPassword } from '@/services/authService'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await forgotPassword({ email })
      
      if (response.success) {
        toast.success(response.message || 'If an account exists, a reset link was sent.')
        setTimeout(() => {
          router.push('/login')
        }, 1500)
      } else {
        toast.error(response.message || 'Failed to send reset email')
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
      <div className="min-h-screen flex flex-col md:flex-row">
        {/* Left side - Decorative (match setup/login) */}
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
            <h2 className="text-4xl font-bold mb-6">Forgot your password?</h2>
            <p className="text-lg mb-8 text-green-50">
              Enter your email and we’ll send you a secure link to reset your password.
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                <span className="material-icons-round text-3xl mb-2">mail</span>
                <h3 className="font-semibold mb-1">Quick Help</h3>
                <p className="text-sm text-green-50">We’ll guide you to regain access safely</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4">
                <span className="material-icons-round text-3xl mb-2">lock_reset</span>
                <h3 className="font-semibold mb-1">Secure</h3>
                <p className="text-sm text-green-50">Reset links expire to keep your account safe</p>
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
                <h2 className="text-3xl font-bold text-green-600 mb-2">Forgot Password</h2>
                <p className="text-gray-500">We’ll email you a reset link</p>
              </div>

              {/* Desktop header */}
              <div className="hidden md:block text-center mb-8">
                <h1 className="text-3xl font-bold text-green-600 mb-2">Forgot Password</h1>
                <p className="text-gray-500">Enter your email to receive a reset link</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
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
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700">
                  {loading ? 'Sending...' : 'Send reset link'}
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



