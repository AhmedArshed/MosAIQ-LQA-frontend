"use client"

import { useState, useEffect } from "react"
import { UserForm } from "@/components/users/user-form"
import { UsersTable } from "@/components/users/users-table"
import { getUsers, getUserStats, deleteUser, resendInvitation } from "@/services/userService"
import { User, UserStats } from "@/types/user.types"
import { CustomToaster } from "@/components/CustomToaster"
import { useUserList } from '@/reactQuery/hooks/useUserList'
import { toast } from 'sonner'
import { useAppSelector } from "@/store/hooks"

interface UsersPageProps {
  onNavigate: (page: string) => void
}

function UsersPage({ onNavigate }: UsersPageProps) {
  const [showUserForm, setShowUserForm] = useState(false)
  const { data: users, isLoading: usersLoading, isError, refetch } = useUserList(1)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  
  // Get current user from auth state
  const currentUser = useAppSelector((state) => state.auth.user)

  // Filter out current user from the list
  const filteredUsers = users?.filter(user => user.email !== currentUser?.email) || []


  const handleAddUser = (userData: User) => {
    // Close the form
    setShowUserForm(false)
    setEditingUser(null)
    
    // Refresh the users list after adding/editing
    refetch()
    
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setShowUserForm(true)
  }

  const handleDeleteUser = async (userId: number) => {
    try {
      await deleteUser(userId)
      toast.success("User deleted successfully")
      // Refresh the users list after deletion
      refetch()
    } catch (error) {
      toast.error("Failed to delete user")
      console.error('Error deleting user:', error)
    }
  }


  // Listen for new user button click from header
  useEffect(() => {
    const handleNewUserClick = () => {
      setShowUserForm(true)
    }
    
    window.addEventListener('newUserClick', handleNewUserClick)
    return () => window.removeEventListener('newUserClick', handleNewUserClick)
  }, [])

  if (isError) return <div>Error loading users</div>

  return (
    <div className="flex h-screen bg-white">
      <CustomToaster />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Content */}
        <main className="flex-1">
          {/* Users Table */}
          <UsersTable 
            users={filteredUsers} 
            onEdit={handleEditUser} 
            onDelete={handleDeleteUser}
            isLoading={usersLoading}
            onResendInvite={async (userId: number) => {
              try {
                await resendInvitation(userId)
                toast.success('Invitation resent successfully')
              } catch (e: any) {
                toast.error(e?.message || 'Failed to resend email')
              }
            }}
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