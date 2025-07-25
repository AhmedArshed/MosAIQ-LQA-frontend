"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
// import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// import { Search, Filter, Plus, Bell, Menu } from "lucide-react"
import {  Filter, Plus } from "lucide-react"
// import { AppSidebar } from "@/components/app-sidebar"
import { ClientForm } from "@/components/clients/client-form"
import { ClientsTable } from "@/components/clients/clients-table"
import { getClients, Client , getClientStats, ClientStatsResponse }  from "@/services/clientService" // Adjust the import path as necessary
import { errorNotify } from "@/components/CustomToaster"

interface ClientsPageProps {
  onNavigate: (page: string) => void
}

export function ClientsPage({ onNavigate }: ClientsPageProps) {
  const [showClientForm, setShowClientForm] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [clientStats, setClientStats] = useState<ClientStatsResponse | null>(null)



  const fetchClients = async () => {
    const clientsData = await getClients()
    setClients(clientsData?.data || [])
  }


  const fetchClientStats = async () => {
    try {
      const stats = await getClientStats();
      setClientStats(stats || null);
    } catch (error) {
      console.error("Failed to fetch client stats:", error);
      errorNotify("Failed to fetch client stats");
    }
  }



  useEffect(() => {
    

    fetchClients()

    fetchClientStats()
  }, [])
    
  const handleAddClient = (clientData: Client) => {
    if (editingClient) {
      setClients(clients.map((c) => (c.id === editingClient.id ? { ...clientData, id: editingClient.id } : c)))
      setEditingClient(null)
    } else {
      const newClient = {
        ...clientData,
        id: Date.now().toString(),
        projectsCount: 0,
        status: "active" as const,
      }
      setClients([newClient, ...clients])
    }
    setShowClientForm(false)
  }

  const handleEditClient = (client: Client) => {
    setEditingClient(client)
    setShowClientForm(true)
  }

  const handleDeleteClient = (clientId: string) => {
    setClients(clients.filter((c) => String(c.id) !== String(clientId)))
  }

  const activeClients = clients.filter((c) => c.status?.toLocaleLowerCase() === "active").length
  const totalProjects = clients.reduce((sum, c) => sum + (c.project_count || 0), 0)

  return (
    <div className="flex h-screen bg-gray-50">
      

      {/* Main Content */}
      {/* Content */}
        <main className="flex-1 p-3">
          {/* Controls */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-600">All Clients</span>
                <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
                  {clients.length}
                </Badge>
              </div>
              <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
                <Filter className="w-3 h-3 mr-1" />
                Filter
              </Button>
            </div>
            <Button
              className="bg-[#35b083] hover:bg-[#2d9970] h-6 text-xs rounded-md"
              onClick={() => setShowClientForm(true)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add Client
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{clientStats?.data?.overview?.total_clients}</div>
                <div className="text-xs text-gray-600">Total Clients</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{clientStats?.data?.overview?.active_clients}</div>
                <div className="text-xs text-gray-600">Active Clients</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{clientStats?.data?.projects?.total_projects}</div>
                <div className="text-xs text-gray-600">Total Projects</div>
              </CardContent>
            </Card>
          </div>

          {/* Clients Table */}
          <ClientsTable clients={clients} onEdit={handleEditClient} onDelete={handleDeleteClient} />
        </main>

      {/* Client Form Modal */}
      <ClientForm
        isOpen={showClientForm}
        onClose={() => {
          setShowClientForm(false)
          setEditingClient(null)
        }}
        onSubmit={handleAddClient}
        client={editingClient}
      />
    </div>
  )
}


// export default ClientsPage;


// pages/restricted.tsx
// import { useEffect } from 'react'
// import { useRouter } from 'next/router'
// import { useRouter } from 'next/router'


export default function RestrictedPage() {
  useEffect(() => {
    window.location.href = '/projects';
  }, [])
  return null
}
