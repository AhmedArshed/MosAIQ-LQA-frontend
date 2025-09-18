"use client"



// import {  Bell,  Menu, User, Settings, LogOut } from "lucide-react"
import {    Menu, User, Settings, LogOut, ChevronDown } from "lucide-react"
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// import { Button } from "@/components/ui/button"
import { logout } from '@/store/features/auth/authSlice'
import { logout as apiLogout } from '@/services/authService'
import { useRouter } from 'next/navigation'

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

            <div className="flex items-center gap-3">
              {/* Role Chip */}
              <span className="chip bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium border border-emerald-200 capitalize">
                {user?.role || 'Admin'}
              </span>
              
              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <User className="w-4 h-4" />
                    <span>{user?.display_name || user?.email?.split('@')[0] || 'User'}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem className="cursor-pointer" onClick={() => router.push('/profile')}>
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => router.push('/settings')}>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-red-600 focus:text-red-600" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
  )
}


