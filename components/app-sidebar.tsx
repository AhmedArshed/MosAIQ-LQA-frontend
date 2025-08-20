"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Briefcase, Users, ArrowLeft, LayoutDashboard, UserSquare2 } from "lucide-react"
import clsx from 'clsx'
import { usePathname } from 'next/navigation'
import { useEffect } from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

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
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Projects',
    href: '/projects',
    icon: Briefcase,
  },
  {
    label: 'Clients',
    href: '/clients',
    icon: UserSquare2,
  },
  {
    label: 'Users',
    href: '/users',
    icon: Users,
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

  return (
    <TooltipProvider>
      <div className={clsx(
        "h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}>
        {/* Logo */}
        <div className={clsx(
          "px-4 py-4 border-b border-gray-200",
          isCollapsed ? "px-2" : "px-4"
        )}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#35b083] rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-base">M</span>
            </div>
            {!isCollapsed && (
              <div>
                <span className="font-semibold text-gray-900">MosAIQ LQA</span>
                <div className="text-xs text-gray-500">Language Quality Assurance</div>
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
                  "w-full justify-start text-[#35b083] bg-[#35b083]/10 h-9 text-sm hover:bg-[#35b083]/20",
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
              {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`)

                const navItem = (
                  <Link
                    href={href}
                    className={clsx(
                      'w-full flex flex-row items-center rounded-lg text-sm transition-all duration-200',
                      isCollapsed ? 'px-2 py-2 justify-center' : 'px-3 py-2',
                      isActive
                        ? 'text-[#35b083] bg-[#35b083]/10 font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {!isCollapsed && <span className="ml-3">{label}</span>}
                  </Link>
                )

                return (
                  <li key={href}>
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
      </div>
    </TooltipProvider>
  )
}
