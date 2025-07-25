"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Users, Mail, Building } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

import { Client }  from "@/services/clientService"

// interface Client {
//   id: string
//   name: string
//   industry: string
//   email: string
//   projectsCount?: number
//   status?: "active" | "inactive"
// }

interface ClientsTableProps {
  clients: Client[]
  onEdit: (client: Client) => void
  onDelete: (clientId: string) => void
}

export function ClientsTable({ clients, onEdit, onDelete }: ClientsTableProps) {
  return (
    <Card className="flex-1 flex flex-col">
      <CardContent className="p-0 flex-1 flex flex-col">
        <div className="overflow-auto max-h-[calc(100vh-200px)]">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Client Name</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Industry</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Email</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Projects</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600 text-xs">Status</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-3 h-3 text-[#35b083] flex-shrink-0" />
                      <span className="text-[#35b083] text-sm font-medium">{client.user_info.display_name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Building className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-900 text-sm uppercase">{client.industry}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-900 text-sm">{client.user_info.email}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="secondary" className="bg-gray-100 text-xs h-4 px-2 rounded-md">
                      {client.project_count || 0}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <Badge
                      variant="secondary"
                      className={`text-xs h-4 px-2 rounded-md uppercase ${
                        client.status?.toLocaleLowerCase() === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {client.status || "active"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-5 w-5 rounded-md">
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(client)}>Edit Client</DropdownMenuItem>
                        {/* <DropdownMenuItem onClick={() => onDelete(client.id)} className="text-red-600">
                          Delete Client
                        </DropdownMenuItem> */}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
