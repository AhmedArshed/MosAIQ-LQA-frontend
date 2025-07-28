"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Briefcase, Building2, Users, Folder, ArrowLeft } from "lucide-react"
import clsx from 'clsx'
import { usePathname } from 'next/navigation'
import { useRecentlyProjectList } from '@/reactQuery/hooks/useRecentlyProjectList'
import { useEffect, useRef } from "react"



interface AppSidebarProps {
  currentPage?: "projects" | "jobs" | "job-creation" | "clients" | "vendors"
  onNavigate?: (page: string) => void
  showBackButton?: boolean
  backButtonText?: string
  onBack?: () => void
}



// const navItems = [
//   { label: 'Projects', href: '/projects' },
//   { label: 'Clients', href: '/clients' },
// ]


const navItems = [
  // {
  //   label: 'Dashboard',
  //   href: '/dashboard',
  //   icon: LayoutDashboard,
  // },
  {
    label: 'Projects',
    href: '/projects',
    icon: Briefcase,
  },
  // {
  //   label: 'Clients',
  //   href: '/clients',
  //   icon: Users,
  // },
  // {
  //   label: 'Vendors',
  //   href: '/vendors',
  //   icon: Building2,
  // },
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
}: AppSidebarProps) {
    const { data: recentProjects = [], isLoading, isError, refetch } = useRecentlyProjectList();

    const pathname = usePathname()

    // const isOnProjectDetailPage = /^\/projects\/\d+$/.test(pathname);
    // const isOnProjectsListPage = pathname === '/projects';
      // const prevPathname = useRef(pathname); // Track previous pathname




  // Refetch recent projects on mount
  useEffect(() => {
    if ((/^\/projects\/\d+$/.test(pathname)) || (pathname === '/projects')) {
      refetch();
    }
    // prevPathname.current = pathname; // Update the previous pathname

  }, [pathname, refetch]); // Refetch when entering or leaving the project detail or list page

  


  return (
    <div className="w-56 h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="px-3 py-2 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#35b083] rounded flex items-center justify-center">
            <span className="text-white font-bold text-xs">M</span>
          </div>
          <span className="font-semibold text-gray-900 text-sm">MosAIQ LQA</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2">
        {/* Back Button */}
        {showBackButton && onBack && (
          <div className="mb-2">
            <Button
              variant="ghost"
              onClick={onBack}
              className="w-full justify-start text-[#35b083] bg-[#35b083]/10 h-8 px-2 text-sm hover:bg-[#35b083]/20"
            >
              <ArrowLeft className="w-3 h-3 mr-2" />
              {backButtonText}
            </Button>
          </div>
        )}

        {/* Main Navigation */}
        <div className="space-y-0.5">

<ul className="space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`)

          return (
            <li key={href} >
              <Link
                href={href}
                className={clsx(
                  'w-full flex flex-row items-center justify-start h-8 px-2 text-sm gap-3',
                  isActive
                    ? 'text-[#35b083] bg-[#35b083]/10'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                <Icon className="w-5 h-5 mr-2" />
                {label}
              </Link>
            </li>
          )
        })}

        </ul>

         
        </div>

        {/* Recents */}
        <div className="mt-4">
          <h3 className="text-xs font-medium text-gray-500 mb-2 px-2">Recents</h3>
         
          <div className="space-y-0.5">
            {isLoading ? (
              <div className="text-xs text-gray-400 px-2">Loading...</div>
            ) : isError ? (
              <div className="text-xs text-gray-400 px-2">Failed to load recent projects.</div>
            ) : recentProjects.length === 0 ? (
              <div className="text-xs text-gray-400 px-2">No recent projects</div>
            ) : (
              recentProjects.map((project: { project: { project_name: string, id : number } }, index: number) => (
                <Link
                  key={index}
                  // variant="ghost"
                  href={`/projects/${project.project.id}`}
                  className="w-full justify-start text-gray-600 text-xs h-7 px-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <Folder className="w-3 h-3 mr-2 flex-shrink-0" />
                  <span className="truncate">{project.project.project_name}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </nav>
    </div>
  )
}
