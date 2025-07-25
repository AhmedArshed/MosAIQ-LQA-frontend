"use client"



// import {  Bell,  Menu, User, Settings, LogOut } from "lucide-react"
import {    Menu, User, Settings, LogOut } from "lucide-react"
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// import { Button } from "@/components/ui/button"
import { logout } from '@/store/features/auth/authSlice'
import { logout as apiLogout } from '@/services/authService'

interface AppHeaderProps {
  onToggleSidebar?: () => void
  title?: string
}

export function AppHeader({ onToggleSidebar, title = "Projects" }: AppHeaderProps) {


  const dispatch = useAppDispatch()
    const refreshToken = useAppSelector((state) => state.auth.refreshToken)
    const accessToken = useAppSelector((state) => state.auth.token)

 const handleLogout =  async () => {

  
      try {
        if (accessToken && refreshToken) {
          await apiLogout(refreshToken, accessToken) // Call /api/logout
        }
      } catch (error) {
        console.warn('Logout failed or already invalidated')
      }
      dispatch(logout())
    // window.location.href = '/login'
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <button 
                  onClick={onToggleSidebar}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-accent hover:text-accent-foreground h-6 w-6" 
                  data-sidebar="trigger"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-panel-left"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M9 3v18"></path></svg>
                  <span className="sr-only">Toggle Sidebar</span>
                </button>

                  <Menu className="w-4 h-4 text-gray-400" />
                  
                  <h1 className="text-lg font-semibold text-gray-900">{title}</h1></div>
              
            </div>
            <div className="flex items-center gap-3">
              {/* <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Search projects, clients..." 
                  className="pl-7 h-8 w-64 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div> */}
              {/* <Button variant="ghost" size="icon" className="h-8 w-8">
                <Bell className="w-4 h-4" />
              </Button> */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="h-7 w-7 cursor-pointer hover:ring-2 hover:ring-[#35b083] hover:ring-offset-2 transition-all">
                    <AvatarFallback className="bg-[#35b083] text-white text-xs">M</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem className="cursor-pointer">
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-red-600 focus:text-red-600" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2"   />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
  )
}


