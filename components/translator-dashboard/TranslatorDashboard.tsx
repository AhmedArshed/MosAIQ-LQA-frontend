'use client'

import { useState, useEffect, useRef } from 'react'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { logout } from '@/store/features/auth/authSlice'
import { Eye, ArrowLeft, LogOut, ChevronDown, User, FileText, CheckCircle2, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { getMyJobs, getMyCompletedJobs, getTranslatorResults, getTranslatorFilters, TranslatorResult, MyJob, MyJobsResponse } from '@/services/jobService'
import { DataTable } from '@/components/projects/enhanced-table/data-table'
import { completedJobColumns, CompletedJobRow } from './completed-jobs-columns'
import { getTranslatorSegmentColumns } from './translator-segments-columns'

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
  // Translator segments for selected job
  const [translatorRows, setTranslatorRows] = useState<TranslatorResult[]>([])
  const [isLoadingResults, setIsLoadingResults] = useState(false)
  const [resultsError, setResultsError] = useState<string | null>(null)
  // Server-side filters & pagination state for translator segments table
  const [segmentsPage, setSegmentsPage] = useState(1)
  const [segmentsPageSize, setSegmentsPageSize] = useState(20)
  const [segmentsTotal, setSegmentsTotal] = useState(0)
  const [segmentsFilters, setSegmentsFilters] = useState<{ id: string; value: any }[]>([])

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
      
      const [respAvailable, respCompleted] = await Promise.all([
        getMyJobs(),
        getMyCompletedJobs(),
      ])

      if (respAvailable.success) {
        setAvailableJobs(respAvailable.data.available_jobs)
      } else {
        setAvailableJobs([])
      }

      if (respCompleted.success) {
        setCompletedJobs(respCompleted.data)
      } else {
        setCompletedJobs([])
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

  // Load translator segments with server-side filters & pagination
  useEffect(() => {
    const loadSegments = async () => {
      if (!selectedJob?.id) {
        setTranslatorRows([])
        setSegmentsTotal(0)
        return
      }
      try {
        setIsLoadingResults(true)
        setResultsError(null)

        // Map UI filters to API params
        let segment_order: number | undefined
        let segment_status: 'pending' | 'completed' | undefined
        let source_text: string | undefined
        let action: 'accept' | 'reject' | 'edit' | 'pending' | undefined

        segmentsFilters.forEach((f) => {
          if (f.id === 'segment_order' && f.value) segment_order = Number(f.value)
          if (f.id === 'segment_status' && f.value) segment_status = f.value
          if (f.id === 'source_text' && f.value) source_text = String(f.value)
          if (f.id === 'action' && f.value) action = f.value
        })

        const res = await getTranslatorFilters(Number(selectedJob.id), {
          segment_order,
          segment_status,
          source_text,
          action,
          page: segmentsPage,
          page_size: segmentsPageSize,
        })

        // Normalize response: expect { count, results }
        const items = (res as any)?.data?.results || (Array.isArray((res as any)?.results) ? (res as any).results : [])
        const count = (res as any)?.data?.count ?? (res as any)?.count ?? items.length

        setTranslatorRows(items || [])
        setSegmentsTotal(Number(count) || 0)
      } catch (e) {
        setTranslatorRows([])
        setSegmentsTotal(0)
        setResultsError('Failed to load segments')
      } finally {
        setIsLoadingResults(false)
      }
    }
    loadSegments()
  }, [selectedJob, segmentsPage, segmentsPageSize, segmentsFilters])

  // Fetch server-provided filters (if any future use)
  useEffect(() => {
    if (!selectedJob?.id) return
    getTranslatorFilters(Number(selectedJob.id)).catch(() => {})
  }, [selectedJob])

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
          <div className="w-[70%] mx-4 bg-white rounded-lg px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={closeJobDetails}
                  className="back-button flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">{selectedJob.job_name}</h1>
                  <p className="text-sm text-gray-500">{selectedJob.project_name}</p>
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
              {/* Completion banner outside the table card */}
              {(() => {
                const allCompleted = translatorRows.length > 0 && translatorRows.every(r => (r.segment_status || '').toLowerCase() === 'completed')
                return (
                  <div className="mb-3">
                    <div className="w-full rounded-2xl border border-blue-100 bg-blue-50/70">
                      <div className="flex items-center justify-between gap-4 px-6 py-5">
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border ${allCompleted ? 'bg-blue-500/10 border-blue-300 text-blue-600' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                            <CheckCircle2 className="h-4 w-4" />
                          </div>
                          <div>
                            <div className={`text-sm font-semibold ${allCompleted ? 'text-blue-700' : 'text-gray-700'}`}>All Tasks Completed Successfully!</div>
                            <div className="text-xs text-blue-600/80">Ready to move to the next stage? Once confirmed, tasks cannot be edited.</div>
                          </div>
                        </div>
                        <button
                          className={`shrink-0 rounded-lg px-2.5 py-1 text-sm font-medium transition-colors ${allCompleted ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                          disabled={!allCompleted}
                          title={allCompleted ? '' : 'Please complete all segments before submitting this stage'}
                        >
                          Confirm & Move to Next Stage
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })()}

              <div className="rounded-lg border bg-white overflow-hidden">
                <DataTable
                  columns={getTranslatorSegmentColumns(Number(selectedJob.id))}
                  data={translatorRows}
                  totalItems={segmentsTotal}
                  currentPage={segmentsPage}
                  pageSize={segmentsPageSize}
                  defaultShowFilters={false}
                  manualFiltering={true}
                  emptyMessage={resultsError ? resultsError : (isLoadingResults ? 'Loading...' : 'No segments found')}
                  onPaginationChange={(page, size) => {
                    setSegmentsPage(page)
                    setSegmentsPageSize(size)
                  }}
                  onFiltersChange={(filters) => {
                    setSegmentsPage(1)
                    setSegmentsFilters(filters)
                  }}
                />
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
        <div className="w-[70%] mx-4 bg-white rounded-lg px-6 py-4">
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
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Available Jobs</h3>
                <p className="text-sm text-gray-500">
                  There are no jobs available for translation at the moment. Check back later for new assignments.
                </p>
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
              <div className="text-center py-12 text-gray-500">Loading...</div>
            ) : completedJobs.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Completed Jobs</h3>
                <p className="text-sm text-gray-500">
                  You haven't completed any translation jobs yet. Completed jobs will appear here once you finish them.
                </p>
              </div>
            ) : (
              <DataTable
                columns={completedJobColumns}
                data={completedJobs as unknown as CompletedJobRow[]}
                totalItems={completedJobs.length}
                currentPage={1}
                pageSize={completedJobs.length || 10}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
