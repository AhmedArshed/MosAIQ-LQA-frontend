"use client"

import { useState, useEffect } from 'react'
import { ClientsTable } from '@/components/clients/clients-table'
import { CreateClientModal } from '@/components/clients/create-client-modal'
import { EditClientModal } from '@/components/clients/edit-client-modal'
import { ConfirmationModal } from '@/components/clients/confirmation-modal'
import { getClients, getClientStats, createClient, updateClient, deleteClient, Client, CreateClientPayload, UpdateClientPayload, getClientUsers } from '@/services/clientService'
import { toast } from 'sonner'

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  // Fetch clients and stats on component mount
  useEffect(() => {
    fetchClients()
  }, [])

  // Listen for new client button click from header
  useEffect(() => {
    const handleNewClientClick = () => {
      setCreateModalOpen(true)
    }
    
    window.addEventListener('newClientClick', handleNewClientClick)
    return () => window.removeEventListener('newClientClick', handleNewClientClick)
  }, [])


  const fetchClients = async () => {
    try {
      setIsLoading(true)
      const response = await getClients()
      setClients(response.data)
    } catch (error) {
      toast.error("Failed to fetch clients")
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
      toast.success("Client created successfully")
    } catch (error) {
      toast.error("Failed to create client")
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
        toast.success("Client updated successfully")
      } catch (error) {
        toast.error("Failed to update client")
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
        toast.success("Client deleted successfully")
      } catch (error) {
        toast.error("Failed to delete client")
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
    <main className="flex-1 bg-white">
      {/* Clients Table */}
      <ClientsTable
        clients={clients}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
        onBulkDeleted={fetchClients}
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
