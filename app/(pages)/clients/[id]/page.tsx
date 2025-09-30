"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  Building2, 
  Users, 
  FolderOpen,
  ChevronRight,
  Plus,
  Pencil,
  Trash2
} from "lucide-react"
import { Client, getClient, getClientUsers, createClientUser, ClientUser, updateClientUser, deleteClientUser, resendClientUserInvitation } from "@/services/clientService"
import { getClientProjects } from "@/services/projectService"
import { useToast } from "@/hooks/use-toast"
import { DataTable } from "@/components/projects/enhanced-table/data-table"
import { columns as baseProjectColumns } from "@/components/projects/enhanced-table/columns"
import { UsersTable } from "@/components/users/users-table"
import type { User as AppUser } from "@/types/user.types"

export default function ClientDashboard() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const clientId = params.id as string

  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("users")
  const [users, setUsers] = useState<ClientUser[]>([])
  const [usersCount, setUsersCount] = useState(0)
  const [usersLoading, setUsersLoading] = useState(false)
  const [userSearch, setUserSearch] = useState("")
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [newUserEmail, setNewUserEmail] = useState("")
  const [newUserFullName, setNewUserFullName] = useState("")
  const [creatingUser, setCreatingUser] = useState(false)
  const [editUserOpen, setEditUserOpen] = useState(false)
  const [deleteUserOpen, setDeleteUserOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<ClientUser | null>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [totalItems, setTotalItems] = useState<number>(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const clientColumns = useMemo(() => {
    return (baseProjectColumns as any[]).filter((c: any) => c.accessorKey !== 'client.name')
  }, [])

  useEffect(() => {
    fetchClient()
  }, [clientId])

  useEffect(() => {
    fetchClientProjects()
  }, [clientId, page, pageSize])

  useEffect(() => {
    fetchClientUsers()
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

  const fetchClientProjects = async () => {
    try {
      const response = await getClientProjects(parseInt(clientId))
      const list = response?.projects?.data || []
      setProjects(list)
      setTotalItems(list.length)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch client projects",
        variant: "destructive",
      })
      console.error('Error fetching client projects:', error)
    }
  }

  const fetchClientUsers = async () => {
    try {
      setUsersLoading(true)
      const response = await getClientUsers(parseInt(clientId))
      setUsers((response?.results || []).filter(u => u.is_active))
      setUsersCount(response?.count || 0)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch client users",
        variant: "destructive",
      })
      console.error('Error fetching client users:', error)
    } finally {
      setUsersLoading(false)
    }
  }

  const handleCreateUser = async () => {
    try {
      setCreatingUser(true)
      await createClientUser({
        email: newUserEmail,
        client: parseInt(clientId),
        full_name: newUserFullName,
        is_active: true,
      })
      setAddUserOpen(false)
      setNewUserEmail("")
      setNewUserFullName("")
      await fetchClientUsers()
      toast({ title: "Success", description: "User added successfully" })
    } catch (error: any) {
      toast({ title: "Error", description: error?.message || "Failed to add user", variant: "destructive" })
    } finally {
      setCreatingUser(false)
    }
  }

  const handleUpdateUser = async () => {
    if (!selectedUser) return
    try {
      setCreatingUser(true)
      await updateClientUser(selectedUser.id, {
        full_name: newUserFullName || null,
      })
      setEditUserOpen(false)
      setSelectedUser(null)
      setNewUserEmail("")
      setNewUserFullName("")
      await fetchClientUsers()
      toast({ title: "Success", description: "User updated successfully" })
    } catch (error: any) {
      toast({ title: "Error", description: error?.message || "Failed to update user", variant: "destructive" })
    } finally {
      setCreatingUser(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser) return
    try {
      setCreatingUser(true)
      await deleteClientUser(selectedUser.id)
      setDeleteUserOpen(false)
      setSelectedUser(null)
      await fetchClientUsers()
      toast({ title: "Deleted", description: "User deleted successfully" })
    } catch (error: any) {
      toast({ title: "Error", description: error?.message || "Failed to delete user", variant: "destructive" })
    } finally {
      setCreatingUser(false)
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
      <div className="flex flex-col gap-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <Card className="p-3 bg-white border border-gray-200 rounded-[14px] shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:border-[#35b083]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#35b083]/10">
                <Building2 className="w-4 h-4 text-[#35b083]" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Client Name</p>
                <p className="text-base font-semibold text-gray-900">{client.name}</p>
              </div>
            </div>
          </Card>

          <Card className="p-3 bg-white border border-gray-200 rounded-[14px] shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:border-[#35b083]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#35b083]/10">
                <Users className="w-4 h-4 text-[#35b083]" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Total Users</p>
                <p className="text-base font-semibold text-gray-900">{users.length}</p>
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
          <div className="flex items-center justify-end">
            <Button
              className="bg-[#35b083] hover:bg-[#2d9970] text-white"
              onClick={() => {
                setNewUserFullName("")
                setNewUserEmail("")
                setAddUserOpen(true)
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>

          <UsersTable
            users={users
              .filter(u => {
                const q = userSearch.trim().toLowerCase()
                if (!q) return true
                return (
                  (u.full_name || u.name || '').toLowerCase().includes(q) ||
                  (u.email || '').toLowerCase().includes(q)
                )
              })
              .map(u => ({
              id: u.id,
              email: u.email,
              display_name: u.full_name || u.name || '',
              first_name: '',
              last_name: '',
              role: 'client',
            } as unknown as AppUser))}
            onEdit={(appUser) => {
              const u = users.find(x => x.id === appUser.id)
              if (u) {
                setSelectedUser(u)
                setNewUserFullName(u.full_name || u.name || '')
                setNewUserEmail(u.email || '')
                setEditUserOpen(true)
              }
            }}
            onDelete={(userId) => {
              const u = users.find(x => x.id === userId)
              if (u) {
                setSelectedUser(u)
                setDeleteUserOpen(true)
              }
            }}
            isLoading={usersLoading}
            showRoleColumn={false}
            showFiltersToggle={true}
            onResendInvite={async (userId: number) => {
              try {
                await resendClientUserInvitation(userId)
                toast({ title: 'Invitation resent', description: 'Email has been resent successfully' })
              } catch (e: any) {
                toast({ title: 'Error', description: e?.message || 'Failed to resend email', variant: 'destructive' })
              }
            }}
          />

          {addUserOpen && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-white rounded-[14px] border border-gray-200 shadow p-4 w-full max-w-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Add Client User</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-700">Full name *</label>
                    <Input value={newUserFullName} onChange={e => setNewUserFullName(e.target.value)} placeholder="John Doe" className="mt-1 h-9 rounded-md border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">Email Address *</label>
                    <Input value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} placeholder="user@example.com" className="mt-1 h-9 rounded-md border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => { setNewUserFullName(""); setNewUserEmail(""); setAddUserOpen(false) }} className="h-8">Cancel</Button>
                  <Button onClick={handleCreateUser} disabled={!newUserEmail || !newUserFullName || creatingUser} className="h-8 bg-[#00A875] hover:bg-[#00A875]/90">
                    {creatingUser ? 'Adding...' : 'Add User'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {editUserOpen && selectedUser && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-white rounded-[14px] border border-gray-200 shadow p-4 w-full max-w-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Edit Client User</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-700">Full Name</label>
                    <Input value={newUserFullName} onChange={e => setNewUserFullName(e.target.value)} placeholder={selectedUser.full_name || selectedUser.name || ''} className="mt-1 h-9 rounded-md border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">Email Address</label>
                    <Input value={selectedUser.email} readOnly className="mt-1 h-9 rounded-md border-gray-200 bg-gray-50 focus:border-transparent focus:outline-none" />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setEditUserOpen(false)} className="h-8">Cancel</Button>
                  <Button onClick={handleUpdateUser} disabled={creatingUser} className="h-8 bg-[#00A875] hover:bg-[#00A875]/90">
                    {creatingUser ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {deleteUserOpen && selectedUser && (
            <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Delete Client User</h3>
                <p className="text-sm text-gray-700">Are you sure you want to delete <span className="font-medium">{selectedUser.email}</span>?</p>
                <div className="flex items-center justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setDeleteUserOpen(false)} className="h-8">Cancel</Button>
                  <Button onClick={handleDeleteUser} disabled={creatingUser} className="h-8 bg-red-600 hover:bg-red-700 text-white">
                    {creatingUser ? 'Deleting...' : 'Delete'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          {projects.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects</h3>
              <p className="text-gray-600">This client doesn't have any projects yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-[14px] border border-gray-200 shadow">
              <DataTable
                columns={clientColumns as any}
                data={projects as any}
                totalItems={totalItems}
                currentPage={page}
                pageSize={pageSize}
                onPaginationChange={(newPage, newPageSize) => {
                  setPage(newPage)
                  setPageSize(newPageSize)
                }}
              />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </main>
  )
} 