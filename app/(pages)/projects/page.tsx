"use client"

import { useState , useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {  Filter, Plus,  Clock, Building2, Folder } from "lucide-react"
import {  errorNotify } from "@/components/CustomToaster"
import { NewProjectDialog } from "@/components/projects/new-project-dialog"
import { getProjects, Project } from '@/services/projectService'
import { formatTimestamp } from '@/lib/utils'
import Link from "next/link"

function Dashboard() {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  
  const fetchProjects = async () => {
  try {
    const data = await getProjects() // API call
    setProjects(data?.data) // Set data in state
  } catch (error: any) {
    let message = 'An unexpected error occurred while listing projects.'

    // Axios error
    if (error.response) {
      // Server responded with a status other than 2xx
      message =
        error.response.data?.detail ||
        error.response.data?.message ||
        `Error ${error.response.status}: ${error.response.statusText}`
    } else if (error.request) {
      // Request made but no response received
      message = 'No response from server. Please check your internet connection.'
    } else if (error.message) {
      // Something else happened
      message = error.message
    }

    errorNotify(message)
    console.error('Project Fetch Error:', error)
  }
}


  useEffect(() => {
    // Reset title when returning to projects page
    // setTitle('Projects')
    fetchProjects() // Fetch projects when the component mounts
  }, []) 

  // Filter projects based on search query
  const filteredProjects = projects.filter(project => 
    project.project_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.client?.user_info?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) 
    // || project.client.industry.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (

<>
  

        {/* Content */}
        <main className="flex-1 p-4">
          {/* Controls */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-600">All Projects</span>
                <Badge variant="secondary" className="bg-gray-100 text-xs h-5">
                  {filteredProjects.length}
                </Badge>
              </div>
              <Button variant="outline" size="sm" className="h-7 text-xs bg-transparent">
                <Filter className="w-3 h-3 mr-1" />
                Filter
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs bg-transparent">
                Group
              </Button>
            </div>
            {/* <Button className="bg-[#35b083] hover:bg-[#2d9970] h-7 text-xs" onClick={() => setOpen(true)}>
              <Plus className="w-3 h-3 mr-1" />
              New Project
            </Button> */}

            <Button size="sm" className="gap-2 bg-[#00A875] hover:bg-[#00A875]/90" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              New Project
            </Button>
            <NewProjectDialog open={open} onOpenChange={setOpen} />
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <Card className="p-3">
              <CardContent className="p-0">
                <div className="text-2xl font-bold text-gray-900">{projects.filter(project => project.status.toLocaleLowerCase() === 'active').length}</div>
                <div className="text-xs text-gray-600 mb-1">Active Projects</div>
                <div className="text-xs text-[#35b083]">+2 from last month</div>
              </CardContent>
            </Card>
            <Card className="p-3">
              <CardContent className="p-0">
                <div className="text-2xl font-bold text-gray-900">45</div>
                <div className="text-xs text-gray-600 mb-1">Jobs in Progress</div>
                <div className="text-xs text-[#35b083]">+5 from last week</div>
              </CardContent>
            </Card>
            <Card className="p-3">
              <CardContent className="p-0">
                <div className="text-2xl font-bold text-gray-900">238</div>
                <div className="text-xs text-gray-600 mb-1">Completed Jobs</div>
                <div className="text-xs text-[#35b083]">+26 from last month</div>
              </CardContent>
            </Card>
          </div>

          {/* Projects Table */}
          <Card className="flex-1 flex flex-col">
            <CardContent className="p-0 flex-1 flex flex-col">
              <div className="overflow-auto max-h-[calc(100vh-250px)]">
                <table className="w-full">{/* ...existing code... */}
                  <thead className="border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Project Name</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Client</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Created On</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Languages</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.map((project, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Folder className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                            <Link
                            href={`/projects/${project.id}`} // Use Next.js Link for client-side navigation
                              // onClick={() => setSelectedProject({ name: project.name, client: project.client })}
                              className="text-[#35b083] text-sm hover:underline text-left"
                            >
                              {project.project_name}
                            </Link>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            <span className="text-[#35b083] text-sm">{project.client?.user_info?.display_name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-600 text-sm">{formatTimestamp(project.created_at)}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-1">
                            <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground h-4 px-1 text-xs bg-gray-100 border-gray-300">{project.source_languages[0].code}</div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right h-2 w-2 text-gray-400"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
                            {project.source_languages.map((lang, langIndex) => (
                              <Badge key={langIndex} variant="secondary" className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-secondary/80 h-4 px-1 text-xs bg-[#00A875]/10 text-[#00A875] border-[#00A875]/20">
                                {lang.code}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-2">

                          {project.status.toLocaleLowerCase() === 'active' ?
                          
                          (
                            <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 h-4 px-2 text-xs bg-[#00A875] text-white" data-v0-t="badge">Active</div>
                          )
                          :
                          project.status.toLocaleLowerCase() === 'inactive' ?
                          (
                            <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 h-4 px-2 text-xs bg-orange-100 text-orange-700" data-v0-t="badge">Inactive</div>
                          ) : null

                        }
                          
                          </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </main>
      
    
    </>
  )
}


export default Dashboard