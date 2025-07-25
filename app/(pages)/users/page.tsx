"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Filter, Plus, Bell, Menu } from "lucide-react"
// import { AppSidebar } from "./components/app-sidebar"
import { UserForm } from "@/components/users/user-form"
import { UsersTable } from "@/components/users/users-table"
// import { useTitle } from '@/contexts/TitleContext'
import {  errorNotify } from "@/components/CustomToaster"

import { getUsers ,  getUserStats  } from "@/services/userService"

import { User, UserStats } from "@/types/user.types"


import { CustomToaster } from "@/components/CustomToaster"


// React Query User List Hook

import { useUserList } from '@/reactQuery/hooks/useUserList';

interface UsersPageProps {
  onNavigate: (page: string) => void
}

function UsersPage({ onNavigate }: UsersPageProps) {
  const [showUserForm, setShowUserForm] = useState(false)


  const { data, isLoading, isError } = useUserList(1);





  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)

  const [editingUser, setEditingUser] = useState<User | null>(null)
  // const [users, setUsers] = useState<User[]>([
  //   {
  //     id: "1",
  //     name: "John Smith",
  //     email: "john.smith@company.com",
  //     role: "pm",
  //     projectsCount: 12,
  //     status: "active",
  //   },
  //   {
  //     id: "2",
  //     name: "Sarah Johnson",
  //     email: "sarah@reviewers.com",
  //     role: "translator",
  //     languages: ["en", "fr", "de"],
  //     speciality: "Technical",
  //     projectsCount: 8,
  //     status: "active",
  //   },
  //   {
  //     id: "3",
  //     name: "TransLingo Agency",
  //     email: "contact@translingo.com",
  //     role: "vendor",
  //     languages: ["en", "es", "pt", "it"],
  //     company: "TransLingo Inc.",
  //     speciality: "Marketing",
  //     projectsCount: 15,
  //     status: "active",
  //   },
  //   {
  //     id: "4",
  //     name: "Marie Dubois",
  //     email: "marie@freelance.com",
  //     role: "translator",
  //     languages: ["fr", "en"],
  //     speciality: "Legal",
  //     projectsCount: 6,
  //     status: "active",
  //   },
  //   {
  //     id: "5",
  //     name: "TechCorp Inc.",
  //     email: "contact@techcorp.com",
  //     role: "client",
  //     company: "TechCorp Inc.",
  //     projectsCount: 5,
  //     status: "active",
  //   },
  //   {
  //     id: "6",
  //     name: "Hans Mueller",
  //     email: "hans@germanexpert.de",
  //     role: "translator",
  //     languages: ["de", "en"],
  //     speciality: "Technical",
  //     projectsCount: 4,
  //     status: "active",
  //   },
  // ])


//   const { setTitle } = useTitle()

  const handleAddUser = (userData: User) => {
    if (editingUser) {
      setUsers(users.map((u) => (u.id === editingUser.id ? { ...userData, id: editingUser.id } : u)))
      setEditingUser(null)
    } else {
      const newUser = {
        ...userData,
        id: Date.now().toString(),
        projectsCount: 0,
        status: "active" as const,
      }
      setUsers([newUser, ...users])
    }
    setShowUserForm(false)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setShowUserForm(true)
  }

  const handleDeleteUser = (userId: number) => {
    setUsers(users.filter((u) => u.id !== userId))
  }

  // Helper function to get role count from API data
  const getRoleCount = (role: string) => {
    if (!stats?.role_distribution) return 0
    const roleData = stats.role_distribution.find((r: any) => r.role === role)
    return roleData?.count || 0
  }

  // const activeUsers = users.filter((u) => u.status === "active").length
  const totalProjects = users.reduce((sum, u) => sum + (u.project_counter || 0), 0)
  // const usersByRole = {
  //   manager: users.filter((u) => u.role === "manager").length,
  //   translator: users.filter((u) => u.role === "translator").length,
  //   admin: users.filter((u) => u.role === "admin").length,
  //   editor: users.filter((u) => u.role === "editor").length,
  // }



  const fetchUserStats = async () => {
    try {
      const data = await getUserStats() // API call to fetch users
      setStats(data?.data) // Set stats in state
    } catch (error: any) {

      let message = 'An unexpected error occurred while fetching user stats.'

      // Axios error
      if (error.response) {
        // Server responded with a status other than 2xx
        message =
          error.response.data?.detail ||
          error.response.data?.message ||
          `Error ${error.response.status}: ${error.response.statusText}`
      } else if (error.request) {
        // Request made but no response received
        message = 'No response from server. Please check your internet connection.'
      } else if (error.message) {
        // Something else happened
        message = error.message
      }

      errorNotify(message)
      console.error('User Stats Fetch Error:', error)
    }
  }



// const fetchUsers = async () => {
//   try {
//     const data = await getUsers() // API call
//     setUsers(data?.data) // Set data in state
//   } catch (error: any) {
//     let message = 'An unexpected error occurred while listing users.'

//     // Axios error
//     if (error.response) {
//       // Server responded with a status other than 2xx
//       message =
//         error.response.data?.detail ||
//         error.response.data?.message ||
//         `Error ${error.response.status}: ${error.response.statusText}`
//     } else if (error.request) {
//       // Request made but no response received
//       message = 'No response from server. Please check your internet connection.'
//     } else if (error.message) {
//       // Something else happened
//       message = error.message
//     }

//     errorNotify(message)
//     console.error('Project Fetch Error:', error)
//   }
// }


  useEffect(() => {
    // fetchUsers()
    fetchUserStats()
  },[])


  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading users</div>;

  return (
    <div className="flex h-screen bg-gray-50">
      <CustomToaster />
      {/* Sidebar */}
      {/* <AppSidebar currentPage="users" onNavigate={onNavigate} /> */}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        

        {/* Content */}
        <main className="flex-1 p-3">
          {/* Controls */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-600">All Users</span>
                <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
                  {stats?.overview?.total_users}
                </Badge>
              </div>
              <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent rounded-md">
                <Filter className="w-3 h-3 mr-1" />
                Filter
              </Button>
            </div>
            <Button
              className="bg-[#35b083] hover:bg-[#2d9970] h-6 text-xs rounded-md"
              onClick={() => setShowUserForm(true)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add User
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-6 gap-3 mb-4">
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{stats?.overview?.total_users}</div>
                <div className="text-xs text-gray-600">Total Users</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-purple-600">{getRoleCount("manager")}</div>
                <div className="text-xs text-gray-600">Managers</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-blue-600">{getRoleCount("translator")}</div>
                <div className="text-xs text-gray-600">Translators</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-green-600">{getRoleCount("vendor")}</div>
                <div className="text-xs text-gray-600">Vendors</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-orange-600">{getRoleCount("client")}</div>
                <div className="text-xs text-gray-600">Clients</div>
              </CardContent>
            </Card>
            <Card className="p-2 rounded-lg">
              <CardContent className="p-0">
                <div className="text-lg font-bold text-gray-900">{stats?.overview?.total_projects || totalProjects}</div>
                <div className="text-xs text-gray-600">Total Projects</div>
              </CardContent>
            </Card>
          </div>

          {/* Users Table */}
          <UsersTable users={users} onEdit={handleEditUser} onDelete={handleDeleteUser} />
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


export default UsersPage;