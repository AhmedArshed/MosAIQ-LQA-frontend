"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, Building2, ChevronRight, Plus, Edit } from "lucide-react"
import { useRouter } from 'next/navigation'

interface ClientHeaderProps {
  client?: {
    id: number
    name: string
  } | null
  onBack: () => void
  onAddUser?: () => void
  onEdit?: () => void
}

export function ClientHeader({ client, onBack, onAddUser, onEdit }: ClientHeaderProps) {
  const router = useRouter()

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-2.5 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          {/* Divider */}
          <div className="h-6 w-px bg-gray-200"></div>
          
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div 
              className="flex items-center gap-1 hover:text-gray-700 cursor-pointer transition-colors"
              onClick={() => router.push('/clients')}
            >
              <Building2 className="w-3 h-3" />
              <span>MosAIQ</span>
            </div>
            <ChevronRight className="w-3 h-3" />
            <div className="flex items-center gap-1 text-[#00ab7d]">
              <Building2 className="w-3 h-3" />
              <span className="font-medium">{client?.name || 'Client'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={onEdit}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 border-gray-300 h-8 text-sm px-4 rounded-lg transition-colors duration-200 font-medium"
            >
              <Edit className="w-4 h-4" />
              Edit Client
            </Button>
          )}
          <Button 
            className="inline-flex items-center justify-center bg-[#00ab7d] hover:bg-[#00ab7d]/90 text-white h-8 text-sm px-4 rounded-lg transition-colors duration-200 font-medium" 
            onClick={onAddUser}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create User
          </Button>
        </div>
      </div>
    </div>
  )
}
