"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, RefreshCw } from "lucide-react"
import { 
  ClientUser, 
  getClientUsers, 
  createClientUser, 
  updateClientUser, 
  deleteClientUser, 
  resendClientUserInvitation, 
  bulkDeleteClientUsers,
  getClient
} from "@/services/clientService"
import { ConfirmationModal } from "@/components/clients/confirmation-modal"
import { toast } from 'sonner'
import { ClientUsersTable } from "@/components/clients/client-users-table"
import type { User as AppUser } from "@/types/user.types"
import { useAppSelector } from '@/store/hooks'
import { useTitle } from '@/contexts/TitleContext'

export default function ClientUsersPage() {
  const currentUser = useAppSelector((s) => s.auth.user)
  const { setTitle } = useTitle()
  const [users, setUsers] = useState<ClientUser[]>([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [newUserEmail, setNewUserEmail] = useState("")
  const [newUserFullName, setNewUserFullName] = useState("")
  const [creatingUser, setCreatingUser] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false)
  const [pendingDeleteUser, setPendingDeleteUser] = useState<ClientUser | null>(null)
  const [pendingBulkIds, setPendingBulkIds] = useState<number[]>([])
  const [clientId, setClientId] = useState<number | null>(null)
  const [clientName, setClientName] = useState<string>("")

  useEffect(() => {
    setTitle('Users')
  }, [setTitle])

  useEffect(() => {
    // Listen for "Create User" button click from header
    const handleNewUserClick = () => {
      setAddUserOpen(true)
    }
    
    window.addEventListener('newUserClick', handleNewUserClick)
    
    return () => {
      window.removeEventListener('newUserClick', handleNewUserClick)
    }
  }, [])

  useEffect(() => {
    // Get client_id from Redux store
    if (currentUser?.client_id) {
      setClientId(currentUser.client_id)
      fetchClientName(currentUser.client_id)
    } else {
      toast.error("Client information not available. Please contact support.")
    }
  }, [currentUser])

  useEffect(() => {
    if (clientId) {
      fetchClientUsers()
    }
  }, [clientId])

  const fetchClientName = async (id: number) => {
    try {
      const response = await getClient(id)
      setClientName(response.data.name)
    } catch (error) {
      console.error('Error fetching client name:', error)
    }
  }

  const fetchClientUsers = async () => {
    if (!clientId) return
    
    try {
      setUsersLoading(true)
      const response = await getClientUsers(clientId)
      const usersList = Array.isArray(response) 
        ? response 
        : response?.data || []
      setUsers(usersList)
    } catch (error) {
      toast.error("Failed to fetch users")
      console.error('Error fetching client users:', error)
    } finally {
      setUsersLoading(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!clientId) {
      toast.error("Client information not available")
      return
    }

    if (!newUserEmail || !newUserFullName.trim()) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      setCreatingUser(true)
      await createClientUser(clientId, {
        email: newUserEmail,
        full_name: newUserFullName
      })
      
      toast.success("User created and invitation sent")
      setAddUserOpen(false)
      setNewUserEmail("")
      setNewUserFullName("")
      fetchClientUsers()
    } catch (error: any) {
      console.error('Error creating user:', error)
      
      // Parse and display specific email validation errors
      if (error?.payload?.email) {
        const emailErrors = Array.isArray(error.payload.email) 
          ? error.payload.email 
          : [error.payload.email]
        
        const errorMessage = emailErrors[0]
        if (errorMessage.toLowerCase().includes('already exists')) {
          toast.error("A user with this email already exists")
        } else {
          toast.error(errorMessage)
        }
      } else {
        toast.error(error?.message || "Failed to create user")
      }
    } finally {
      setCreatingUser(false)
    }
  }

  const handleEditUser = async (user: ClientUser, updates: Partial<ClientUser>) => {
    if (!clientId) return
    
    try {
      await updateClientUser(clientId, user.id, updates)
      toast.success("User updated successfully")
      fetchClientUsers()
    } catch (error) {
      toast.error("Failed to update user")
      console.error('Error updating user:', error)
    }
  }

  const handleDeleteUser = (user: ClientUser) => {
    setPendingDeleteUser(user)
    setConfirmDeleteOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!clientId || !pendingDeleteUser) return
    
    try {
      await deleteClientUser(clientId, pendingDeleteUser.id)
      toast.success("User deleted successfully")
      fetchClientUsers()
    } catch (error) {
      toast.error("Failed to delete user")
      console.error('Error deleting user:', error)
    } finally {
      setConfirmDeleteOpen(false)
      setPendingDeleteUser(null)
    }
  }

  const handleBulkDelete = (userIds: number[]) => {
    setPendingBulkIds(userIds)
    setConfirmBulkOpen(true)
  }

  const handleConfirmBulkDelete = async () => {
    if (!clientId || pendingBulkIds.length === 0) return
    
    try {
      const result = await bulkDeleteClientUsers(pendingBulkIds)
      if (result.success) {
        toast.success(`${pendingBulkIds.length} user(s) deleted successfully`)
        fetchClientUsers()
      } else {
        toast.error(result.message || "Failed to delete users")
      }
    } catch (error) {
      toast.error("Failed to delete users")
      console.error('Error bulk deleting users:', error)
    } finally {
      setConfirmBulkOpen(false)
      setPendingBulkIds([])
    }
  }

  const handleResendInvitation = async (userId: number) => {
    if (!clientId) return
    
    try {
      await resendClientUserInvitation(userId)
      toast.success("Invitation sent successfully")
    } catch (error) {
      toast.error("Failed to resend invitation")
      console.error('Error resending invitation:', error)
    }
  }

  // Convert ClientUser to AppUser format for the table
  const formattedUsers: AppUser[] = users.map(user => ({
    id: user.id,
    email: user.email,
    first_name: '',
    last_name: '',
    display_name: user.full_name || user.name || '',
    role: 'client',
    project_counter: 0,
    status: user.is_active ? 'active' : 'inactive',
    profile: {
      type: 'basic' as const,
      id: user.id,
      is_active: user.is_active,
      last_login: null,
      date_joined: user.date_joined || new Date().toISOString()
    }
  }))

  if (!clientId) {
    return (
      <div className="flex-1 p-6">
        <div className="flex items-center justify-center h-full">
          <Skeleton className="h-12 w-64" />
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          <ClientUsersTable
            users={formattedUsers}
            isLoading={usersLoading}
            onEdit={(user) => {
              const clientUser = users.find(u => u.id === user.id)
              if (clientUser) {
                handleEditUser(clientUser, { full_name: user.display_name })
              }
            }}
            onDelete={(user) => {
              const clientUser = users.find(u => u.id === user.id)
              if (clientUser) {
                handleDeleteUser(clientUser)
              }
            }}
            onBulkDeleted={fetchClientUsers}
          />
        </div>
      </div>

      {/* Add User Modal */}
      {addUserOpen && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => {
            if (!creatingUser) {
              setAddUserOpen(false)
              setNewUserEmail("")
              setNewUserFullName("")
            }
          }}
        >
          <div 
            className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold mb-4">Add New User</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={newUserFullName}
                  onChange={(e) => setNewUserFullName(e.target.value)}
                  placeholder="Enter full name"
                  disabled={creatingUser}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Enter email address"
                  disabled={creatingUser}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAddUserOpen(false)
                    setNewUserEmail("")
                    setNewUserFullName("")
                  }}
                  disabled={creatingUser}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={creatingUser || !newUserEmail || !newUserFullName.trim()}
                  className="bg-[#00ab7d] hover:bg-[#00ab7d]/90"
                >
                  {creatingUser ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Add User
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={confirmDeleteOpen}
        onClose={() => {
          setConfirmDeleteOpen(false)
          setPendingDeleteUser(null)
        }}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        message={`Are you sure you want to delete ${pendingDeleteUser?.full_name || pendingDeleteUser?.name || pendingDeleteUser?.email}? This action cannot be undone.`}
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmationModal
        open={confirmBulkOpen}
        onClose={() => {
          setConfirmBulkOpen(false)
          setPendingBulkIds([])
        }}
        onConfirm={handleConfirmBulkDelete}
        title="Delete Users"
        message={`Are you sure you want to delete ${pendingBulkIds.length} user(s)? This action cannot be undone.`}
      />
    </>
  )
}

