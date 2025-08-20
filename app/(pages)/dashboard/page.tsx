'use client'

import { withAuth } from '@/hoc/withAuth'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useProjectList } from '@/reactQuery/hooks/useProjectList'
import { useUserList } from '@/reactQuery/hooks/useUserList'
import { useJobStats } from '@/reactQuery/hooks/useJobStats'

function DashboardPage() {
  const { data: projectData, isLoading: projectsLoading } = useProjectList()
  const { data: users = [], isLoading: usersLoading } = useUserList()
  const { data: jobStats = { total_jobs: 0, in_progress: 0, completed: 0, pending: 0 }, isLoading: jobsLoading } = useJobStats()

  const projects = projectData?.projects || []

  const firstRowCards = [
    {
      title: 'Total Projects',
      value: projects.length,
      icon: 'auto_awesome',
      iconBg: '#6366F1', // Brighter indigo
    },
    {
      title: 'Total Users',
      value: users.length,
      icon: 'diversity_3',
      iconBg: '#9333EA', // Brighter purple
    },
    {
      title: 'Total Jobs',
      value: jobStats.total_jobs,
      icon: 'work',
      iconBg: '#D97706', // Brighter amber
    },
  ]

  const secondRowCards = [
    {
      title: 'Jobs in Progress',
      value: jobStats.in_progress,
      icon: 'pending_actions',
      iconBg: '#0EA5E9', // Sky blue
    },
    {
      title: 'Pending Jobs',
      value: jobStats.pending,
      icon: 'schedule',
      iconBg: '#F59E0B', // Amber
    },
    {
      title: 'Completed Jobs',
      value: jobStats.completed,
      icon: 'task_alt',
      iconBg: '#22C55E', // Green
    },
  ]

  return (
    <div className="p-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Stats Grid */}
        <div className="space-y-6 mb-8">
          {/* First row: 3 cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(projectsLoading || usersLoading || jobsLoading) ? (
              // Loading skeletons for first 3 cards
              [...Array(3)].map((_, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-lg flex-shrink-0" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-12 mb-1" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              firstRowCards.map((stat, index) => (
                <Card key={index} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="material-icons-round text-blue-600 text-xl">
                        {stat.icon}
                      </span>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-sm text-gray-600">{stat.title}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          {/* Second row: 3 cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(projectsLoading || usersLoading || jobsLoading) ? (
              // Loading skeletons for remaining 3 cards
              [...Array(3)].map((_, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-lg flex-shrink-0" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-12 mb-1" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              secondRowCards.map((stat, index) => (
                <Card key={index + 4} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-0 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="material-icons-round text-green-600 text-xl">
                        {stat.icon}
                      </span>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-sm text-gray-600">{stat.title}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Recent Projects and Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Projects */}
          <Card className="p-6 hover:shadow-lg transition-all duration-200 overflow-hidden relative group">
            <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity duration-200" 
              style={{
                background: 'linear-gradient(135deg, #35b083 0%, transparent 100%)'
              }}
            />
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="material-icons-round text-[#35b083] text-2xl">folder_special</span>
                Recent Projects
              </h2>
              <span className="material-icons-round text-[#35b083] text-xl cursor-pointer hover:scale-110 transition-transform">add_circle</span>
            </div>
            <div className="space-y-4">
              {projectsLoading ? (
                // Loading skeletons for project list
                [...Array(5)].map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <div>
                        <Skeleton className="h-4 w-40 mb-2" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                ))
              ) : projects?.slice(0, 5).map((project: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-4 bg-[#35b083]/5 hover:bg-[#35b083]/10 rounded-xl transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="bg-white p-2 rounded-lg shadow-sm">
                      <span className="material-icons-round text-[#35b083]">description</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 group-hover:text-[#35b083] transition-colors">{project.project_name}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <span className="material-icons-round text-xs">schedule</span>
                        {new Date(project.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-[#35b083]/10 text-[#35b083] border border-[#35b083]/20">
                      {project.status}
                    </span>
                    <span className="material-icons-round text-gray-400 group-hover:text-[#35b083] transition-colors">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Users */}
          <Card className="p-6 hover:shadow-lg transition-all duration-200 overflow-hidden relative group">
            <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity duration-200" 
              style={{
                background: 'linear-gradient(135deg, #35b083 0%, transparent 100%)'
              }}
            />
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="material-icons-round text-[#35b083] text-2xl">group_add</span>
                Recent Users
              </h2>
              <span className="material-icons-round text-[#35b083] text-xl cursor-pointer hover:scale-110 transition-transform">person_add</span>
            </div>
            <div className="space-y-4">
              {usersLoading ? (
                // Loading skeletons for users list
                [...Array(5)].map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-lg" />
                      <div>
                        <Skeleton className="h-4 w-32 mb-2" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </div>
                ))
              ) : users.slice(0, 5).map((user: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-4 bg-[#35b083]/5 hover:bg-[#35b083]/10 rounded-xl transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center">
                      <span className="material-icons-round text-[#35b083]">person</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900 group-hover:text-[#35b083] transition-colors">{user.email}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <span className="material-icons-round text-xs">badge</span>
                        {user.role}
                      </p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-[#35b083] transition-colors">
                    <span className="material-icons-round">more_vert</span>
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default withAuth(DashboardPage)