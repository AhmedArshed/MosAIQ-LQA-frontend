"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, Building2, Plus, Edit, Trash2 } from "lucide-react"
import { ClientsTable } from '@/components/clients/clients-table'
import { CreateClientModal } from '@/components/clients/create-client-modal'
import { EditClientModal } from '@/components/clients/edit-client-modal'
import { ConfirmationModal } from '@/components/clients/confirmation-modal'
import { getClients, getClientStats, createClient, updateClient, deleteClient, Client, CreateClientPayload, UpdateClientPayload, getClientUsers } from '@/services/clientService'
import { useToast } from '@/hooks/use-toast'

export default function ClientsPage() {
  const { toast } = useToast()
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [totalUsersAcrossClients, setTotalUsersAcrossClients] = useState<number>(0)
  const [usersCountLoading, setUsersCountLoading] = useState<boolean>(false)

  // Calculate stats from clients data
  const stats = {
    total_clients: clients.length,
    total_users: totalUsersAcrossClients
  }

  // Fetch clients and stats on component mount
  useEffect(() => {
    fetchClients()
  }, [])

  useEffect(() => {
    const fetchAllClientUserCounts = async () => {
      if (!clients || clients.length === 0) {
        setTotalUsersAcrossClients(0)
        return
      }
      try {
        setUsersCountLoading(true)
        const counts = await Promise.all(
          clients.map(async (c) => {
            try {
              const res = await getClientUsers(c.id)
              return res?.count || 0
            } catch {
              return 0
            }
          })
        )
        const sum = counts.reduce((acc, n) => acc + n, 0)
        setTotalUsersAcrossClients(sum)
      } finally {
        setUsersCountLoading(false)
      }
    }
    fetchAllClientUserCounts()
  }, [clients])

  const fetchClients = async () => {
    try {
      setIsLoading(true)
      const response = await getClients()
      setClients(response.data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch clients",
        variant: "destructive",
      })
      console.error('Error fetching clients:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateClient = async (clientData: { name: string }) => {
    try {
      await createClient(clientData)
      await fetchClients()
      setCreateModalOpen(false)
      toast({
        title: "Success",
        description: "Client created successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create client",
        variant: "destructive",
      })
      console.error('Error creating client:', error)
    }
  }

  const handleEditClient = async (clientData: { name: string }) => {
    if (selectedClient) {
      try {
        const payload: UpdateClientPayload = {
          name: clientData.name
        }
        
        await updateClient(selectedClient.id, payload)
        await fetchClients() // Refresh the list
        setEditModalOpen(false)
        setSelectedClient(null)
        toast({
          title: "Success",
          description: "Client updated successfully",
        })
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to update client",
          variant: "destructive",
        })
        console.error('Error updating client:', error)
      }
    }
  }

  const handleDeleteClient = async () => {
    if (selectedClient) {
      try {
        await deleteClient(selectedClient.id)
        await fetchClients() // Refresh the list
        setDeleteModalOpen(false)
        setSelectedClient(null)
        toast({
          title: "Success",
          description: "Client deleted successfully",
        })
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete client",
          variant: "destructive",
        })
        console.error('Error deleting client:', error)
      }
    }
  }

  const handleEdit = (client: Client) => {
    setSelectedClient(client)
    setEditModalOpen(true)
  }

  const handleDelete = (client: Client) => {
    setSelectedClient(client)
    setDeleteModalOpen(true)
  }

  return (
    <main className="flex-1 p-4 bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 min-h-screen">
      {/* Combined Summary Cards and Create Button */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          <Card className="p-4 bg-white border border-gray-200 rounded-[14px] shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#35b083] transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-200">
                <Building2 className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                {isLoading || usersCountLoading ? (
                  <div className="space-y-1">
                    <Skeleton className="h-5 w-12" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_clients}</p>
                    <p className="text-sm text-gray-600">Total Clients</p>
                  </>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white border border-gray-200 rounded-[14px] shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#35b083] transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-200">
                <Users className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                {isLoading ? (
                  <div className="space-y-1">
                    <Skeleton className="h-5 w-12" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_users}</p>
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-xs text-gray-500 mt-1">Across all clients</p>
                  </>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Create Client Button */}
        <div className="md:self-start">
          <Button
            onClick={() => setCreateModalOpen(true)}
            className="bg-[#35b083] hover:bg-[#2d9970] text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Client
          </Button>
        </div>
      </div>

      {/* Clients Table */}
      <ClientsTable
        clients={clients}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {/* Modals */}
      <CreateClientModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateClient}
      />

      <EditClientModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false)
          setSelectedClient(null)
        }}
        onSubmit={handleEditClient}
        client={selectedClient}
      />

      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false)
          setSelectedClient(null)
        }}
        onConfirm={handleDeleteClient}
        title="Delete Client"
        message={`Are you sure you want to delete "${selectedClient?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </main>
  )
}
