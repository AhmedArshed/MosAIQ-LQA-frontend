'use client'

import { useState, useEffect, useRef } from 'react'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { logout } from '@/store/features/auth/authSlice'
import { Eye, ArrowLeft, LogOut, ChevronDown, User } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { getMyJobs, MyJob, MyJobsResponse } from '@/services/jobService'

// Sample data structure as requested
const availableJobs = [
  {
    id: "job-1",
    projectName: "E-commerce Platform",
    title: "Translation",
    sourceLanguage: "EN",
    targetLanguage: "ES", 
    jobStage: "Translator",
    totalSegments: 147,
    completedTasks: 25,
    pendingTasks: 122,
    tasks: [
      { id: "t1", name: "Homepage hero copy", status: "Pending", text: "Verify translation accuracy for hero headline and subtext." },
      { id: "t2", name: "CTA microcopy", status: "Completed", text: "Ensure call-to-action strings follow brand tone and glossary." },
      { id: "t3", name: "Product descriptions", status: "Pending", text: "Translate product catalog descriptions maintaining SEO keywords." },
      { id: "t4", name: "Navigation menu", status: "Completed", text: "Localize main navigation and breadcrumb labels." },
      { id: "t5", name: "Footer content", status: "Pending", text: "Translate footer links and legal disclaimers." }
    ]
  },
  {
    id: "job-2",
    projectName: "Mobile App Localization",
    title: "UI Translation",
    sourceLanguage: "EN",
    targetLanguage: "FR",
    jobStage: "Translator",
    totalSegments: 89,
    completedTasks: 45,
    pendingTasks: 44,
    tasks: [
      { id: "t6", name: "Login screen", status: "Completed", text: "Translate authentication flow messages and labels." },
      { id: "t7", name: "Settings menu", status: "Pending", text: "Localize user preferences and configuration options." },
      { id: "t8", name: "Error messages", status: "Completed", text: "Translate system error and validation messages." }
    ]
  }
]

const completedJobs = [
  {
    id: "job-3",
    projectName: "Corporate Website",
    title: "Content Translation",
    sourceLanguage: "EN",
    targetLanguage: "DE",
    jobStage: "Completed",
    totalSegments: 234,
    completedTasks: 234,
    pendingTasks: 0,
    tasks: [
      { id: "t9", name: "About us page", status: "Completed", text: "Translate company history and mission statement." },
      { id: "t10", name: "Services overview", status: "Completed", text: "Localize service descriptions and benefits." }
    ]
  },
  {
    id: "job-4",
    projectName: "Marketing Campaign",
    title: "Ad Copy Translation",
    sourceLanguage: "EN",
    targetLanguage: "IT",
    jobStage: "Completed",
    totalSegments: 56,
    completedTasks: 56,
    pendingTasks: 0,
    tasks: [
      { id: "t11", name: "Social media posts", status: "Completed", text: "Translate promotional content for social platforms." }
    ]
  },
  {
    id: "job-5",
    projectName: "User Manual",
    title: "Technical Translation",
    sourceLanguage: "EN",
    targetLanguage: "JA",
    jobStage: "Completed",
    totalSegments: 178,
    completedTasks: 178,
    pendingTasks: 0,
    tasks: [
      { id: "t12", name: "Installation guide", status: "Completed", text: "Translate step-by-step installation instructions." },
      { id: "t13", name: "Troubleshooting", status: "Completed", text: "Localize common issues and solutions." }
    ]
  }
]

export default function TranslatorDashboard() {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const router = useRouter()
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  // API data state
  const [availableJobs, setAvailableJobs] = useState<MyJob[]>([])
  const [completedJobs, setCompletedJobs] = useState<MyJob[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const openJobDetails = (job: any) => {
    setSelectedJob(job)
  }

  const closeJobDetails = () => {
    setSelectedJob(null)
  }

  const openEditor = (taskId: string) => {
    console.log('Opening editor for task:', taskId)
    // TODO: Navigate to editor view
  }

  const handleLogout = () => {
    dispatch(logout())
    toast.success('Logged out successfully')
    router.push('/login')
    setShowDropdown(false)
  }

  const handleProfile = () => {
    console.log('Profile clicked')
    // TODO: Navigate to profile page
    setShowDropdown(false)
  }

  // Fetch my jobs from API
  const fetchMyJobs = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await getMyJobs()
      
      if (response.success) {
        setAvailableJobs(response.data.available_jobs)
        setCompletedJobs(response.data.completed_jobs)
      } else {
        setError(response.message || 'Failed to fetch jobs')
        toast.error('Failed to load jobs')
      }
    } catch (error: any) {
      console.error('Error fetching my jobs:', error)
      setError('Failed to fetch jobs')
      toast.error('Failed to load jobs')
    } finally {
      setIsLoading(false)
    }
  }

  // Load jobs on component mount
  useEffect(() => {
    fetchMyJobs()
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  if (selectedJob) {
    return (
      <div className="min-h-screen bg-[#f6fbf9]">
        {/* Fixed Header */}
        <header className="page-header fixed top-4 left-0 right-0 z-50 flex justify-center">
          <div className="w-[70%] mx-4 bg-white shadow-lg rounded-lg px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={closeJobDetails}
                  className="back-button flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">{selectedJob.title}</h1>
                  <p className="text-sm text-gray-500">{selectedJob.projectName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="chip bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium border border-emerald-200">
                  Translator
                </span>
                
                {/* Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>{user?.display_name || user?.email}</span>
                    <ChevronDown className={`w-3 h-3 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showDropdown && (
                    <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                      <div className="py-1">
                        <button
                          onClick={handleProfile}
                          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                        >
                          <User className="w-4 h-4" />
                          Profile
                        </button>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Details Screen Content */}
        <div className="pt-32 px-6">
          <div className="w-[65%] mx-auto">
            <div className="details-screen">
              <div className="table-container bg-green-50 rounded-lg shadow-sm border border-green-200 overflow-hidden">
                <div className="table-wrap">
                  <table className="tasks-table w-full">
                    <thead className="sticky top-0 bg-green-50 border-b border-green-200">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Source</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-green-100">
                      {selectedJob.tasks.map((task: any) => (
                        <tr 
                          key={task.id} 
                          className="bg-white hover:bg-green-50 cursor-pointer transition-colors"
                          onClick={() => openEditor(task.id)}
                        >
                          <td className="py-3 px-4">
                            <div className="text-sm text-gray-900" title={task.text}>
                              {task.text.split(' ').slice(0, 5).join(' ')}
                              {task.text.split(' ').length > 5 && '...'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold tracking-wide border ${
                              task.status === 'Completed' 
                                ? 'bg-[rgba(5,150,105,0.12)] text-[#065f46] border-[rgba(5,150,105,0.35)]' 
                                : 'bg-[rgba(247,206,70,0.15)] text-[#8a6b11] border-[rgba(247,206,70,0.45)]'
                            }`} style={{ letterSpacing: '0.2px' }}>
                              {task.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6fbf9]">
      {/* Fixed Header */}
      <header className="page-header fixed top-4 left-0 right-0 z-50 flex justify-center">
        <div className="w-[70%] mx-4 bg-white shadow-lg rounded-lg px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Jobs Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Manage available and completed jobs at a glance</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="chip bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium border border-emerald-200">
                Translator
              </span>
              
              {/* Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.display_name || user?.email}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showDropdown && (
                  <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                    <div className="py-1">
                      <button
                        onClick={handleProfile}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <div className="pt-36 px-6">
        <div className="w-[65%] mx-auto space-y-8">
          {/* Available Jobs Section */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Jobs</h2>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[18px]">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-20 mb-3"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 mb-4">{error}</p>
                <button 
                  onClick={fetchMyJobs}
                  className="px-4 py-2 bg-[#2b7a66] text-white rounded-lg hover:bg-[#246b5a] transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : availableJobs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No available jobs at the moment</p>
              </div>
            ) : (
              <div className="cards-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[18px]">
                {availableJobs.map((job) => (
                <div 
                  key={job.id} 
                  className="job-card bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200 cursor-pointer relative min-w-[300px]"
                  onClick={() => openJobDetails(job)}
                >
                  {/* Eye Icon */}
                  <button 
                    className="card-eye absolute top-3 right-3 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-[#2b7a66] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      openJobDetails(job)
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {/* Project Name */}
                  <p className="text-xs uppercase text-gray-500 font-medium tracking-wide mb-2">
                    {job.project_name}
                  </p>

                  {/* Job Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {job.job_name}
                  </h3>

                  {/* Language Direction */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="chip bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 px-2 py-1 rounded-full text-xs font-medium border border-purple-200">
                      {job.source_language} → {job.target_language}
                    </span>
                  </div>

                  {/* Job Stage */}
                  <p className="text-sm text-gray-600 mb-3">
                    Stage: <span className="font-medium text-[#2b7a66]">{job.job_stage}</span>
                  </p>

                  {/* Stats */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Segments:</span>
                      <span className="font-medium text-gray-900">{job.total_segments}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Completed:</span>
                      <span className="font-medium text-[#2e7d58]">{job.completed_tasks}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Pending:</span>
                      <span className="font-medium text-[#f2c94c]">{job.pending_tasks}</span>
                    </div>
                  </div>
                </div>
                ))}
              </div>
            )}
          </section>

          {/* Completed Jobs Section */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Completed Jobs</h2>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[18px]">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-5 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-16 mb-3"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : completedJobs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No completed jobs yet</p>
              </div>
            ) : (
              <div className="completed-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[18px]">
                {completedJobs.map((job) => (
                <div 
                  key={job.id} 
                  className="completed-card bg-white border border-gray-200 rounded-[14px] p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#2b7a66] transition-all duration-200 cursor-pointer relative min-w-[220px]"
                  onClick={() => openJobDetails(job)}
                >
                  {/* No eye icon for completed jobs */}

                  {/* Project Name */}
                  <p className="text-xs uppercase text-gray-500 font-medium tracking-wide mb-2">
                    {job.project_name}
                  </p>

                  {/* Job Title */}
                  <h3 className="text-base font-semibold text-gray-900 mb-3">
                    {job.job_name}
                  </h3>

                  {/* Language Direction */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="chip bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 px-2 py-1 rounded-full text-xs font-medium border border-purple-200">
                      {job.source_language} → {job.target_language}
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-medium text-gray-900">{job.total_segments}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Completed:</span>
                      <span className="font-medium text-[#2e7d58]">{job.completed_tasks}</span>
                    </div>
                  </div>
                </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
