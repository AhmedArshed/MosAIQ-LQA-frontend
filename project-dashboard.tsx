"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Filter, Plus, Bell, Clock, Building2, Folder, MoreHorizontal, Menu } from "lucide-react"
import { ProjectDetails } from "./project-details"
import { AppSidebar } from "./components/app-sidebar"
import { useState } from "react"
import { ClientsPage } from "./clients-page"
import { VendorsPage } from "./vendors-page"

export default function Component() {
  const [selectedProject, setSelectedProject] = useState<{ name: string; client: string } | null>(null)
  const [currentPage, setCurrentPage] = useState<"projects" | "clients" | "vendors">("projects")

  const handleNavigation = (page: string) => {
    setCurrentPage(page as "projects" | "clients" | "vendors")
    setSelectedProject(null) // Clear any selected project when navigating
  }

  const projects = [
    {
      name: "Website Localization",
      client: "TechCorp Inc.",
      createdOn: "Jun 3 10:49",
      languages: ["en-US", "fr", "de", "es", "ja"],
    },
    {
      name: "Mobile App Translation",
      client: "GlobalApp Ltd.",
      createdOn: "Jun 3 10:49",
      languages: ["en-US", "zh", "ko", "ru"],
    },
    {
      name: "Marketing Materials",
      client: "BrandX",
      createdOn: "Jun 3 10:49",
      languages: ["en-US", "fr", "de", "it"],
    },
    {
      name: "User Documentation",
      client: "SoftSolutions",
      createdOn: "Jun 3 10:49",
      languages: ["en-US", "es", "pt", "fr"],
    },
    {
      name: "E-commerce Platform",
      client: "ShopGlobal",
      createdOn: "Jun 3 10:49",
      languages: ["en-US", "de", "fr", "it", "es", "nl"],
    },
  ]

  // Render different pages based on current page state
  if (currentPage === "clients") {
    return <ClientsPage onNavigate={handleNavigation} />
  }

  if (currentPage === "vendors") {
    return <VendorsPage onNavigate={handleNavigation} />
  }

  if (selectedProject) {
    return <ProjectDetails project={selectedProject} onBack={() => setSelectedProject(null)} />
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AppSidebar currentPage="projects" onNavigate={handleNavigation} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Menu className="w-4 h-4 text-gray-400" />
              <h1 className="text-lg font-semibold text-gray-900">Projects</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input placeholder="Search projects, clients..." className="pl-7 h-8 w-64 text-sm" />
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Bell className="w-4 h-4" />
              </Button>
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-[#35b083] text-white text-xs">M</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4">
          {/* Controls */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-600">All Projects</span>
                <Badge variant="secondary" className="bg-gray-100 text-xs h-5">
                  12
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
            <Button className="bg-[#35b083] hover:bg-[#2d9970] h-7 text-xs">
              <Plus className="w-3 h-3 mr-1" />
              New Project
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <Card className="p-3">
              <CardContent className="p-0">
                <div className="text-2xl font-bold text-gray-900">12</div>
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
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-gray-200 bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Project Name</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Client</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Created On</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Languages</th>
                      <th className="w-8"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Folder className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                            <button
                              onClick={() => setSelectedProject({ name: project.name, client: project.client })}
                              className="text-[#35b083] text-sm hover:underline text-left"
                            >
                              {project.name}
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            <span className="text-[#35b083] text-sm">{project.client}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            <span className="text-gray-600 text-sm">{project.createdOn}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            {project.languages.map((lang, langIndex) => (
                              <Badge key={langIndex} variant="secondary" className="text-xs h-4 px-1">
                                {lang}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <MoreHorizontal className="w-3 h-3" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
