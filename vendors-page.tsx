"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Filter, Plus, Bell, Menu } from "lucide-react"
import { AppSidebar } from "./components/app-sidebar"
import { VendorForm } from "./components/vendors/vendor-form"
import { VendorsTable } from "./components/vendors/vendors-table"

interface Vendor {
  id: string
  name: string
  email: string
  languages: string[]
  localStatus: "local" | "remote" | "hybrid"
  projectsCount?: number
  status?: "active" | "inactive"
}

interface VendorsPageProps {
  onNavigate: (page: string) => void
}

export function VendorsPage({ onNavigate }: VendorsPageProps) {
  const [showVendorForm, setShowVendorForm] = useState(false)
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null)
  const [vendors, setVendors] = useState<Vendor[]>([
    {
      id: "1",
      name: "Sarah Johnson",
      email: "sarah@freelance.com",
      languages: ["en", "fr", "de"],
      localStatus: "remote",
      projectsCount: 8,
      status: "active",
    },
    {
      id: "2",
      name: "TransLingo Agency",
      email: "contact@translingo.com",
      languages: ["en", "es", "pt", "it"],
      localStatus: "hybrid",
      projectsCount: 12,
      status: "active",
    },
    {
      id: "3",
      name: "Hans Mueller",
      email: "hans@germanexpert.de",
      languages: ["de", "en"],
      localStatus: "local",
      projectsCount: 5,
      status: "active",
    },
    {
      id: "4",
      name: "Global Translations Ltd",
      email: "info@globaltrans.com",
      languages: ["en", "ja", "ko", "zh"],
      localStatus: "remote",
      projectsCount: 15,
      status: "active",
    },
  ])

  const handleAddVendor = (vendorData: Vendor) => {
    if (editingVendor) {
      setVendors(vendors.map((v) => (v.id === editingVendor.id ? { ...vendorData, id: editingVendor.id } : v)))
      setEditingVendor(null)
    } else {
      const newVendor = {
        ...vendorData,
        id: Date.now().toString(),
        projectsCount: 0,
        status: "active" as const,
      }
      setVendors([newVendor, ...vendors])
    }
    setShowVendorForm(false)
  }

  const handleEditVendor = (vendor: Vendor) => {
    setEditingVendor(vendor)
    setShowVendorForm(true)
  }

  const handleDeleteVendor = (vendorId: string) => {
    setVendors(vendors.filter((v) => v.id !== vendorId))
  }

  const activeVendors = vendors.filter((v) => v.status === "active").length
  const totalProjects = vendors.reduce((sum, v) => sum + (v.projectsCount || 0), 0)
  const localVendors = vendors.filter((v) => v.localStatus === "local").length

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AppSidebar currentPage="vendors" onNavigate={onNavigate} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Menu className="w-4 h-4 text-gray-400" />
              <h1 className="text-lg font-semibold text-gray-900">Vendors</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input placeholder="Search vendors..." className="pl-7 h-8 w-64 text-sm" />
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Bell className="w-4 h-4" />
              </Button>
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-[#00ab7d] text-white text-xs">M</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-3">
          {/* Controls */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-600">All Vendors</span>
                <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
                  {vendors.length}
                </Badge>
              </div>
              <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
                <Filter className="w-3 h-3 mr-1" />
                Filter
              </Button>
            </div>
            <Button
              className="bg-[#00ab7d] hover:bg-[#00ab7d] h-6 text-xs rounded-md"
              onClick={() => setShowVendorForm(true)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add Vendor
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{vendors.length}</div>
                <div className="text-xs text-gray-600">Total Vendors</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{activeVendors}</div>
                <div className="text-xs text-gray-600">Active Vendors</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{localVendors}</div>
                <div className="text-xs text-gray-600">Local Vendors</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{totalProjects}</div>
                <div className="text-xs text-gray-600">Total Projects</div>
              </CardContent>
            </Card>
          </div>

          {/* Vendors Table */}
          <VendorsTable vendors={vendors} onEdit={handleEditVendor} onDelete={handleDeleteVendor} />
        </main>
      </div>

      {/* Vendor Form Modal */}
      <VendorForm
        isOpen={showVendorForm}
        onClose={() => {
          setShowVendorForm(false)
          setEditingVendor(null)
        }}
        onSubmit={handleAddVendor}
        vendor={editingVendor}
      />
    </div>
  )
}
