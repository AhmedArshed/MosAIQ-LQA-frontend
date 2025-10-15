"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Briefcase, Users, ArrowLeft, UserSquare2, LogOut, ListOrdered } from "lucide-react"
import clsx from 'clsx'
import { usePathname } from 'next/navigation'
import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { logout } from '@/store/features/auth/authSlice'
import { logout as apiLogout } from '@/services/authService'
import { toast } from 'sonner'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

interface AppSidebarProps {
  currentPage?: "projects" | "jobs" | "job-creation" | "clients" | "vendors"
  onNavigate?: (page: string) => void
  showBackButton?: boolean
  backButtonText?: string
  onBack?: () => void
  isCollapsed?: boolean
}

const navItems = [
  {
    label: 'Projects',
    href: '/projects',
    icon: Briefcase,
    roles: ['admin', 'manager', 'client'] as const
  },
  {
    label: 'Clients',
    href: '/clients',
    icon: UserSquare2,
    roles: ['admin', 'manager'] as const
  },
  {
    label: 'Users',
    href: '/users',
    hrefClient: '/client-users', // Different route for client role
    icon: Users,
    roles: ['admin', 'manager', 'client'] as const
  },
  {
    label: 'Jobs Queue',
    href: '/jobs-queue',
    icon: ListOrdered,
    roles: ['admin', 'manager'] as const
  }
]

export function AppSidebar({
  currentPage = "projects",
  onNavigate,
  showBackButton = false,
  backButtonText = "Back",
  onBack,
  isCollapsed = false,
}: AppSidebarProps) {
  const pathname = usePathname()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const accessToken = useAppSelector((s) => s.auth.token)
  const refreshToken = useAppSelector((s) => s.auth.refreshToken)

  // Filter navigation items based on user role
  const filteredNavItems = navItems.filter(item => {
    if (!item.roles) return true
    return item.roles.includes(user?.role as any)
  })

  const handleLogout = async () => {
    try {
      if (accessToken && refreshToken) {
        await apiLogout(refreshToken, accessToken)
      }
    } catch {}
    dispatch(logout())
    toast.success('Logged out successfully')
  }

  return (
    <TooltipProvider>
      <div className={clsx(
        "h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}>
        {/* Logo */}
        <div className={clsx(
          "px-4 py-2.5 border-b border-gray-200 shadow-sm",
          isCollapsed ? "px-2" : "px-4"
        )}>
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="MosAIQ logo"
              width={32}
              height={32}
              className="rounded-lg flex-shrink-0"
              priority
            />
            {!isCollapsed && (
              <div>
                <span className="font-semibold text-gray-900">MosAIQ LQA</span>
                <div className="text-xs text-gray-500">AI Localization Solution</div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4">
          {/* Back Button */}
          {showBackButton && onBack && (
            <div className="mb-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className={clsx(
                  "w-full justify-start text-[#00ab7d] bg-[#00ab7d]/10 h-9 text-sm hover:bg-[#00ab7d]/20",
                  isCollapsed ? "px-2" : "px-3"
                )}
              >
                <ArrowLeft className="w-4 h-4" />
                {!isCollapsed && <span className="ml-2">{backButtonText}</span>}
              </Button>
            </div>
          )}

          {/* Main Navigation */}
          <div className="space-y-1">
            <ul className="space-y-1">
              {filteredNavItems.map((item) => {
                const { href, hrefClient, label, icon: Icon } = item
                // Use client-specific route if user is client and hrefClient is defined
                const actualHref = (user?.role === 'client' && hrefClient) ? hrefClient : href
                const isActive = pathname === actualHref || pathname.startsWith(`${actualHref}/`)

                const navItem = (
                  <Link
                    href={actualHref}
                    className={clsx(
                      'w-full flex flex-row items-center rounded-lg text-sm transition-all duration-200',
                      isCollapsed ? 'px-2 py-2 justify-center' : 'px-3 py-2',
                      isActive
                        ? 'text-[#00ab7d] bg-[#00ab7d]/10 font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {!isCollapsed && <span className="ml-3">{label}</span>}
                  </Link>
                )

                return (
                  <li key={actualHref}>
                    {isCollapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          {navItem}
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          <p>{label}</p>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      navItem
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>

        {/* User Section at bottom */}
        <div className="mt-auto mb-1 p-2">
          <div className={clsx("flex items-center", isCollapsed ? "flex-col gap-2" : "justify-between gap-2")}> 
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#00ab7d] text-white flex items-center justify-center text-xs font-semibold">
                {(user?.display_name || user?.email || 'User')
                  .split(' ')
                  .filter(Boolean)
                  .map(w => w[0]?.toUpperCase())
                  .slice(0,2)
                  .join('')}
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {user?.display_name || user?.email?.split('@')[0] || 'User'}
                  </div>
                  <div className="mt-0">
                    <span className="chip bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-medium border border-emerald-200 capitalize">
                      {user?.role || 'user'}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 p-0 text-red-600 hover:bg-red-50"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Logout?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to sign out? Make sure to save any work in progress before continuing.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} className="bg-red-600 hover:bg-red-700">Logout</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
