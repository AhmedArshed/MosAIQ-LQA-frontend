"use client"



// import {  Bell,  Menu, User, Settings, LogOut } from "lucide-react"
import {    Menu } from "lucide-react"
import { useAppDispatch, useAppSelector } from '@/store/hooks'
// import { Button } from "@/components/ui/button"
import { logout } from '@/store/features/auth/authSlice'
import { logout as apiLogout } from '@/services/authService'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface AppHeaderProps {
  onToggleSidebar?: () => void
  title?: string
}

export function AppHeader({ onToggleSidebar, title = "Projects" }: AppHeaderProps) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const refreshToken = useAppSelector((state) => state.auth.refreshToken)
  const accessToken = useAppSelector((state) => state.auth.token)
  const user = useAppSelector((state) => state.auth.user)

 const handleLogout =  async () => {

  
      try {
        if (accessToken && refreshToken) {
          await apiLogout(refreshToken, accessToken)
        }
      } catch (error) {
        console.warn('Logout failed or already invalidated')
      }
      dispatch(logout())
      toast.success('Logged out successfully')
  }

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-50 shadow-sm">
          <div className="flex items-center justify-between max-w-[1600px] mx-auto">
            <div className="flex items-center gap-4">
              <button 
                onClick={onToggleSidebar}
                className="inline-flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 p-2 transition-all duration-200" 
                data-sidebar="trigger"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-panel-left"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M9 3v18"></path></svg>
                <span className="sr-only">Toggle Sidebar</span>
              </button>
              
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
              </div>
            </div>

            {/* User controls moved to sidebar bottom */}
            <div />
          </div>
        </header>
  )
}


