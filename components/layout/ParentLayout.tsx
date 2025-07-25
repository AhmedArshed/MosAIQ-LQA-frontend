'use client'

import React, { useState } from 'react'
import { useAppSelector } from '@/store/hooks'
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader }  from "@/components/app-header"



interface ParentLayoutProps {
  children: React.ReactNode
  title?: string
}

const ParentLayout: React.FC<ParentLayoutProps> = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  // If user is not authenticated, render children without sidebar/header
  if (!isAuthenticated) {
    return (
      <div className="h-screen bg-gray-50">
        {children}
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div 
        className={`transition-all duration-300 ease-in-out ${
          sidebarOpen 
            ? 'translate-x-0 opacity-100 z-10' 
            : '-translate-x-full opacity-0 w-0 -z-10'
        }`}
      >
        <AppSidebar />
      </div>

      {/* Main content area */}
      <div className="flex flex-col flex-1 transition-all duration-300 ease-in-out">
        {/* Header */}
        <AppHeader onToggleSidebar={toggleSidebar} title={title} />

        {/* Page content */}
        {children}
      </div>
    </div>
  )
}

export default ParentLayout
