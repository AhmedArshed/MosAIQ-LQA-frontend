'use client'

import React, { useState, useEffect } from 'react'
import { useAppSelector } from '@/store/hooks'
import { usePathname } from 'next/navigation'
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader }  from "@/components/app-header"

interface ParentLayoutProps {
  children: React.ReactNode
  title?: string
}

const ParentLayout: React.FC<ParentLayoutProps> = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isReloading, setIsReloading] = useState(false)
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const pathname = usePathname()
  
  // Check if we're on specific pages
  const isProjectsPage = pathname === '/projects' || pathname.endsWith('/projects')
  const isClientsPage = pathname === '/clients' || pathname.endsWith('/clients')
  const isUsersPage = pathname === '/users' || pathname.endsWith('/users')
  const isClientUsersPage = pathname === '/client-users' || pathname.endsWith('/client-users')
  const isJobsQueuePage = pathname === '/jobs-queue' || pathname.endsWith('/jobs-queue')

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  // Listen for reload state changes from Jobs Queue page
  useEffect(() => {
    const handleReloadStart = () => setIsReloading(true)
    const handleReloadEnd = () => setIsReloading(false)
    
    window.addEventListener('reloadJobsQueueStart', handleReloadStart)
    window.addEventListener('reloadJobsQueueEnd', handleReloadEnd)
    
    return () => {
      window.removeEventListener('reloadJobsQueueStart', handleReloadStart)
      window.removeEventListener('reloadJobsQueueEnd', handleReloadEnd)
    }
  }, [])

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
        <AppHeader 
          onToggleSidebar={toggleSidebar} 
          title={title}
          showNewProjectButton={isProjectsPage && user?.role !== 'client'}
          onNewProjectClick={() => {
            // This will be handled by the projects page component
            const event = new CustomEvent('newProjectClick')
            window.dispatchEvent(event)
          }}
          showNewClientButton={isClientsPage}
          onNewClientClick={() => {
            // This will be handled by the clients page component
            const event = new CustomEvent('newClientClick')
            window.dispatchEvent(event)
          }}
          showNewUserButton={isUsersPage || isClientUsersPage}
          onNewUserClick={() => {
            // This will be handled by the users page component
            const event = new CustomEvent('newUserClick')
            window.dispatchEvent(event)
          }}
          addButtonText={isClientUsersPage ? "Create User" : undefined}
          showReloadButton={isJobsQueuePage}
          onReloadClick={() => {
            // This will be handled by the jobs queue page component
            const event = new CustomEvent('reloadJobsQueue')
            window.dispatchEvent(event)
          }}
          isReloading={isReloading}
        />

        {/* Page content */}
        {children}
      </div>
    </div>
  )
}

export default ParentLayout
