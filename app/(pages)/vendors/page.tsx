"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
// import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {  Filter, Plus } from "lucide-react"
// import { Search, Filter, Plus, Bell, Menu } from "lucide-react"
// import { AppSidebar } from "@/components/app-sidebar"
import { VendorForm } from "@/components/vendors/vendor-form"
import { VendorsTable } from "@/components/vendors/vendors-table"
import { Vendor, getVendorFullName, getVendorLanguageCodes } from "@/interfaces/vendor"
import { getVendors } from "@/services/vendorService"
import { errorNotify } from "@/components/CustomToaster"

// Interface for component props - follows PascalCase
interface VendorsPageProps {
  onNavigate: (page: string) => void
}

export function VendorsPage({ onNavigate }: VendorsPageProps) {
  const [showVendorForm, setShowVendorForm] = useState(false)
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null)
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)

  const fetchVendors = async () => {
    try {
      setLoading(true)
      const data = await getVendors()
      setVendors(data?.data)
    } catch (error: any) {
      console.error('Error fetching vendors:', error)
      let message = 'An unexpected error occurred while loading vendors.'

      if (error.response) {
        message = error.response.data?.detail || 
                 error.response.data?.message || 
                 `Error ${error.response.status}: ${error.response.statusText}`
      } else if (error.request) {
        message = 'No response from server. Please check your internet connection.'
      } else if (error.message) {
        message = error.message
      }

      errorNotify(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVendors()
  }, [])

  const handleAddVendor = (vendorData: any) => {
    // For now, we'll handle the form submission but actual API integration 
    // should be implemented here
    console.log('Add vendor:', vendorData)
    setShowVendorForm(false)
  }

  const handleEditVendor = (vendor: any) => {
    // Convert API vendor to form format if needed
    setEditingVendor(vendor)
    setShowVendorForm(true)
  }

  const handleDeleteVendor = (vendorId: number) => {
    // Implement delete API call here
    console.log('Delete vendor:', vendorId)
  }

  // Transform API vendors to component format
  const transformedVendors = vendors.map(vendor => ({
    id: vendor.id.toString(),
    name: getVendorFullName(vendor),
    email: vendor?.user?.email,
    languages: getVendorLanguageCodes(vendor),
    localStatus: "remote" as const, // API doesn't have this field, default to remote
    projectsCount: 0, // API doesn't have this field, default to 0
    status: vendor?.user?.status.toLowerCase() as "active" | "inactive"
  }))

  const activeVendors = vendors.filter((v) => v?.user?.status.toLowerCase() === "active").length
  const totalProjects = 0 // Since API doesn't provide project counts yet
  const localVendors = 0 // Since API doesn't provide localStatus, we'll show 0 for now

  return (
    <>
      <main className="flex-1 p-3">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading vendors...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Controls */}
            <div className="flex items-center justify-between mb-3">          <div className="flex items-center gap-2">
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

          {/* Stats Cards */}        <div className="grid grid-cols-4 gap-3 mb-4">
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
          </>
        )}
        </main>

        {/* Vendor Form Modal */}
      <VendorForm
        isOpen={showVendorForm}
        onClose={() => {
          setShowVendorForm(false)
          setEditingVendor(null)
        }}
        onSubmit={handleAddVendor}
        vendor={null} // TODO: Transform API vendor to form vendor when editing
      />
    </>
  )
}

// export default VendorsPage;


export default function RestrictedPage() {
  useEffect(() => {
    window.location.href = '/projects';
  }, [])
  return null
}
