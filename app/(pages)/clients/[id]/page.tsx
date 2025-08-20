"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  Building2, 
  Users, 
  FolderOpen,
  ChevronRight
} from "lucide-react"
import { Client, getClient } from "@/services/clientService"
import { useToast } from "@/hooks/use-toast"

export default function ClientDashboard() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const clientId = params.id as string

  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("users")

  useEffect(() => {
    fetchClient()
  }, [clientId])

  const fetchClient = async () => {
    try {
      setIsLoading(true)
      const response = await getClient(parseInt(clientId))
      setClient(response.data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch client details",
        variant: "destructive",
      })
      console.error('Error fetching client:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    router.push('/clients')
  }

  if (isLoading) {
    return (
      <main className="flex-1 p-4 bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 min-h-screen">
        <div className="mb-6">
          <Skeleton className="h-8 w-32 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
        <Skeleton className="h-96 w-full" />
      </main>
    )
  }

  if (!client) {
    return (
      <main className="flex-1 p-4 bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 min-h-screen">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Client Not Found</h2>
          <p className="text-gray-600 mb-4">The client you're looking for doesn't exist.</p>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Clients
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 p-4 bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 min-h-screen">
      {/* Breadcrumbs and Back Button */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="p-0 h-auto font-normal text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium">Client Dashboard</span>
        </div>
      </div>

      {/* Client Metadata Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
          <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Client Name</p>
                <p className="text-lg font-semibold text-gray-900">{client.name}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-0 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-lg font-semibold text-gray-900">0</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Material-like Tabs */}
        <div className="border-b border-gray-200 mb-4">
          <TabsList className="-mb-px flex gap-6 bg-transparent p-0">
            <TabsTrigger
              value="users"
              className="relative -mb-px px-2 py-2 data-[state=active]:text-[#2d9970] data-[state=active]:font-medium text-gray-600 hover:text-gray-900 rounded-none border-b-2 border-transparent data-[state=active]:border-[#2d9970]"
            >
              Users
            </TabsTrigger>
            <TabsTrigger
              value="projects"
              className="relative -mb-px px-2 py-2 data-[state=active]:text-[#2d9970] data-[state=active]:font-medium text-gray-600 hover:text-gray-900 rounded-none border-b-2 border-transparent data-[state=active]:border-[#2d9970]"
            >
              Projects
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="users" className="space-y-4">
          {/* Empty Users State */}
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Users</h3>
            <p className="text-gray-600">This client doesn't have any users yet.</p>
          </div>
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          {/* Projects Empty State */}
          <div className="text-center py-12">
            <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects</h3>
            <p className="text-gray-600">This client doesn't have any projects yet.</p>
          </div>
        </TabsContent>
      </Tabs>
    </main>
  )
} 