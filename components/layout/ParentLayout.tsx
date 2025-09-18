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
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)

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

  // If user is translator, render without sidebar and header
  if (user?.role === 'translator') {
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
        className={`fixed left-0 top-0 h-screen z-40 transition-all duration-300 ease-in-out ${
          sidebarOpen 
            ? 'w-64' 
            : 'w-16'
        }`}
      >
        <AppSidebar isCollapsed={!sidebarOpen} />
      </div>

      {/* Main content area */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ease-in-out ${
        sidebarOpen ? 'ml-64' : 'ml-16'
      }`}>
        {/* Header */}
        <AppHeader onToggleSidebar={toggleSidebar} title={title} />

        {/* Page content */}
        {children}
      </div>
    </div>
  )
}

export default ParentLayout
