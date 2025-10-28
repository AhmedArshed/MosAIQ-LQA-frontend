'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { forgotPassword } from '@/services/authService'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  // Cleanup toasts when component unmounts
  useEffect(() => {
    return () => {
      toast.dismiss()
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await forgotPassword({ email })
      
      // Always show the same message regardless of backend response
      toast.success('You will receive an email if there is an account with this email')
      setSent(true)
    } catch (e: any) {
      console.error('Forgot password error:', e)
      // Always show the same message regardless of backend response
      toast.success('You will receive an email if there is an account with this email')
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
      <div className="relative min-h-screen flex flex-col md:flex-row bg-white">
        {/* Full-screen subtle gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-50 via-green-50 to-transparent opacity-60" />
        {/* Left side - Intro (white, dark text) */}
        <div className="hidden md:flex md:w-1/2 relative z-10 p-12 text-gray-900 items-center justify-center overflow-hidden bg-transparent">
          {/* Content */}
          <div className="max-w-xl text-center">
            <div className="mb-5 flex justify-center">
              <img src="/logo.png" alt="MosAIQ" width={120} height={120} className="w-[120px] h-[120px] object-contain" />
            </div>
            <h2 className="text-4xl font-bold mb-4">{sent ? 'Check your email' : 'Forgot your password?'}</h2>
            <p className="text-base mb-8 text-gray-700">
              {sent
                ? 'We have sent a password reset link to your email address. Follow the instructions to reset your password.'
                : 'Enter your email and we’ll send you a secure link to reset your password.'}
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-lg">
                <span className="material-icons-round text-3xl mb-2 text-gray-800">mail</span>
                <h3 className="font-semibold mb-1 text-gray-900">Quick Help</h3>
                <p className="text-sm text-gray-600">We’ll guide you to regain access safely</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-lg">
                <span className="material-icons-round text-3xl mb-2 text-gray-800">lock_reset</span>
                <h3 className="font-semibold mb-1 text-gray-900">Secure</h3>
                <p className="text-sm text-gray-600">Reset links expire to keep your account safe</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="relative z-10 flex-1 flex items-center justify-center p-8 bg-transparent">
          <div className="w-full max-w-md">
            <div className="bg-white shadow-lg rounded-2xl p-8 space-y-8">
              {/* Mobile header */}
              <div className="md:hidden text-center mb-8">
                <div className="mb-4 flex justify-center">
                  <img src="/logo.png" alt="MosAIQ" width={120} height={120} className="w-[120px] h-[120px] object-contain" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{sent ? 'Check your email' : 'Forgot Password'}</h2>
                <p className="text-gray-600">{sent ? 'We sent a reset link to your email' : 'We’ll email you a reset link'}</p>
              </div>

              {/* Desktop header */}
              <div className="hidden md:block text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{sent ? 'Check your email' : 'Forgot Password'}</h1>
                <p className="text-gray-600">{sent ? 'Follow the link we sent to reset your password' : 'Enter your email to receive a reset link'}</p>
              </div>

              {/* On-screen success message */}
              {sent && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-sm">
                  An email has been sent to <span className="font-medium">{email}</span>. Please check your inbox and spam folder.
                </div>
              )}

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
                      disabled={loading || sent}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading || sent} className="w-full bg-green-600 hover:bg-green-700">
                  {loading ? (sent ? 'Resending...' : 'Sending...') : (sent ? 'Email sent successfully' : 'Send reset link')}
                </Button>

                <div className="text-center">
                  <button type="button" onClick={() => router.push('/login')} className="text-green-600 hover:text-green-700 font-medium text-sm transition-colors">
                    ← Back to Login
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
  )
}



