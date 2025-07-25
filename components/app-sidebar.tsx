"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Briefcase, Building2, Users, Folder, ArrowLeft } from "lucide-react"
import clsx from 'clsx'
import { usePathname } from 'next/navigation'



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
  const recentProjects = [
    "Demo_LQA",
    "Clevry_Danish and Norwegian",
    "Komatsu - MemoQ",
    "Komatsu_Client Feedback",
    "Brand Guidelines",
  ]

  const handleNavigation = (page: string) => {
    if (onNavigate) {
      onNavigate(page)
    }
  }


  const pathname = usePathname()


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
            {recentProjects.map((project, index) => (
              <Button
                key={index}
                variant="ghost"
                className="w-full justify-start text-gray-600 text-xs h-7 px-2 hover:bg-gray-100"
              >
                <Folder className="w-3 h-3 mr-2 flex-shrink-0" />
                <span className="truncate">{project}</span>
              </Button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  )
}
