"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, Users, UserCheck, UserX, Building2, Globe, Award } from "lucide-react"
import { UserForm } from "@/components/users/user-form"
import { UsersTable } from "@/components/users/users-table"
import { errorNotify } from "@/components/CustomToaster"
import { getUsers, getUserStats, deleteUser } from "@/services/userService"
import { User, UserStats } from "@/types/user.types"
import { CustomToaster } from "@/components/CustomToaster"
import { useUserList } from '@/reactQuery/hooks/useUserList'
import { useToast } from "@/hooks/use-toast"
import { useAppSelector } from "@/store/hooks"

interface UsersPageProps {
  onNavigate: (page: string) => void
}

function UsersPage({ onNavigate }: UsersPageProps) {
  const [showUserForm, setShowUserForm] = useState(false)
  const { data: users, isLoading: usersLoading, isError, refetch } = useUserList(1)
  const [stats, setStats] = useState<UserStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const { toast } = useToast()
  
  // Get current user from auth state
  const currentUser = useAppSelector((state) => state.auth.user)

  // Filter out current user from the list
  const filteredUsers = users?.filter(user => user.email !== currentUser?.email) || []

  // Helper function to get role count from filtered users data
  const getRoleCount = (role: string) => {
    if (!filteredUsers) return 0
    
    // Map role names to match the API response
    const roleMapping: { [key: string]: string } = {
      'manager': 'project_manager',
      'translator': 'translator', 
      'reviewer': 'reviewer'
    }
    
    const apiRole = roleMapping[role] || role
    return filteredUsers.filter(user => user.role === apiRole).length
  }

  const handleAddUser = (userData: User) => {
    // Close the form
    setShowUserForm(false)
    setEditingUser(null)
    
    // Refresh the users list after adding/editing
    refetch()
    
    // Also refresh stats to update role counts
    fetchUserStats()
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setShowUserForm(true)
  }

  const handleDeleteUser = async (userId: number) => {
    try {
      await deleteUser(userId)
      toast({
        title: "Success",
        description: "User deleted successfully",
      })
      // Refresh the users list after deletion
      refetch()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      })
      console.error('Error deleting user:', error)
    }
  }

  const fetchUserStats = async () => {
    try {
      setStatsLoading(true)
      const data = await getUserStats()
      setStats(data?.data)
    } catch (error: any) {
      let message = 'An unexpected error occurred while fetching user stats.'

      if (error.response) {
        message =
          error.response.data?.detail ||
          error.response.data?.message ||
          `Error ${error.response.status}: ${error.response.statusText}`
      } else if (error.request) {
        message = 'No response from server. Please check your internet connection.'
      } else if (error.message) {
        message = error.message
      }

      errorNotify(message)
      console.error('User Stats Fetch Error:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    fetchUserStats()
  }, [])

  if (isError) return <div>Error loading users</div>

  return (
    <div className="flex h-screen bg-gray-50">
      <CustomToaster />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Content */}
        <main className="flex-1 p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Users</h1>
              <p className="text-gray-600 mt-1">Manage your users and their permissions</p>
            </div>
            <Button
              className="bg-[#35b083] hover:bg-[#2d9970] text-white"
              onClick={() => setShowUserForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Project Managers */}
            <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Award className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  {statsLoading ? (
                    <div className="space-y-1">
                      <Skeleton className="h-5 w-12" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-gray-900">{getRoleCount("manager")}</p>
                      <p className="text-sm text-gray-600">Project Managers</p>
                    </>
                  )}
                </div>
              </div>
            </Card>

            {/* Translators */}
            <Card className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 border-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  {statsLoading ? (
                    <div className="space-y-1">
                      <Skeleton className="h-5 w-12" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-gray-900">{getRoleCount("translator")}</p>
                      <p className="text-sm text-gray-600">Translators</p>
                    </>
                  )}
                </div>
              </div>
            </Card>

            {/* Reviewers */}
            <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  {statsLoading ? (
                    <div className="space-y-1">
                      <Skeleton className="h-5 w-12" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-gray-900">{getRoleCount("reviewer")}</p>
                      <p className="text-sm text-gray-600">Reviewers</p>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Users Table */}
          <UsersTable 
            users={filteredUsers} 
            onEdit={handleEditUser} 
            onDelete={handleDeleteUser}
            isLoading={usersLoading}
          />
        </main>
      </div>

      {/* User Form Modal */}
      <UserForm
        isOpen={showUserForm}
        onClose={() => {
          setShowUserForm(false)
          setEditingUser(null)
        }}
        onSubmit={handleAddUser}
        user={editingUser}
      />
    </div>
  )
}

export default UsersPage