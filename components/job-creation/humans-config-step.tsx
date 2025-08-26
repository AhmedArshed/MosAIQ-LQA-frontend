"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users } from "lucide-react"
import { getUsers } from "@/services/userService"
import { User } from '@/types/user.types'

interface HumansConfigStepProps {
  data: {
    translator: string | number
    reviewer: string | number
    arbitrator: string | number
  }
  onChange: (data: any) => void
}

export function WorkflowStep({ data, onChange }: HumansConfigStepProps) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await getUsers()
        console.log('Users API response:', response)
        console.log('Users data:', response.data)
        setUsers(response.data || [])
      } catch (err) {
        console.error('Failed to fetch users:', err)
        setError('Failed to load users. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // Filter users by role, with fallback to show all users if no specific roles found
  const translators = users.filter(user => user.role === 'translator')
  const reviewers = users.filter(user => user.role === 'reviewer')
  
  // If no users with specific roles, show all users as fallback
  const fallbackTranslators = translators.length === 0 ? users : translators
  const fallbackReviewers = reviewers.length === 0 ? users : reviewers
  
  console.log('All users:', users)
  console.log('Translators (translator role):', translators)
  console.log('Reviewers (reviewer role):', reviewers)
  console.log('Fallback translators:', fallbackTranslators)
  console.log('Fallback reviewers:', fallbackReviewers)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-[#35b083]" />
          <h3 className="text-lg font-semibold text-gray-900">Workflow</h3>
        </div>
        <div className="space-y-4">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-[#35b083]" />
          <h3 className="text-lg font-semibold text-gray-900">Workflow</h3>
        </div>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="w-6 h-6 text-[#35b083]" />
        <h3 className="text-lg font-semibold text-gray-900">Workflow</h3>
      </div>

      <div className="space-y-6">
        <div>
          <Label className="text-sm font-medium text-gray-700">Select Reviewer *</Label>
          <Select 
            value={data.reviewer?.toString() || ""} 
            onValueChange={(value) => onChange({ ...data, reviewer: value })}
          >
            <SelectTrigger className="mt-2 h-10 rounded-md">
              <SelectValue placeholder="Choose a reviewer" />
            </SelectTrigger>
            <SelectContent>
              {fallbackReviewers.length > 0 ? (
                fallbackReviewers.map((reviewer) => (
                  <SelectItem key={reviewer.id} value={reviewer.id.toString()}>
                    {reviewer.display_name || `${reviewer.first_name} ${reviewer.last_name}`}
                  </SelectItem>
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-gray-500">
                  No users available
                </div>
              )}
            </SelectContent>
          </Select>
          {reviewers.length === 0 && (
            <p className="text-xs text-gray-500 mt-1">
              No users with 'reviewer' role found. Showing all available users.
            </p>
          )}
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700">Select Translator *</Label>
          <Select 
            value={data.translator?.toString() || ""} 
            onValueChange={(value) => onChange({ ...data, translator: value })}
          >
            <SelectTrigger className="mt-2 h-10 rounded-md">
              <SelectValue placeholder="Choose a translator" />
            </SelectTrigger>
            <SelectContent>
              {fallbackTranslators.length > 0 ? (
                fallbackTranslators.map((translator) => (
                  <SelectItem key={translator.id} value={translator.id.toString()}>
                    {translator.display_name || `${translator.first_name} ${translator.last_name}`}
                  </SelectItem>
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-gray-500">
                  No users available
                </div>
              )}
            </SelectContent>
          </Select>
          {translators.length === 0 && (
            <p className="text-xs text-gray-500 mt-1">
              No users with 'translator' role found. Showing all available users.
            </p>
          )}
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700">Select Arbitrator (Optional)</Label>
          <Select 
            value={data.arbitrator?.toString() || ""} 
            onValueChange={(value) => onChange({ ...data, arbitrator: value })}
          >
            <SelectTrigger className="mt-2 h-10 rounded-md">
              <SelectValue placeholder="Choose an arbitrator (optional)" />
            </SelectTrigger>
            <SelectContent>
              {users.length > 0 ? (
                users.map((arbitrator) => (
                  <SelectItem key={arbitrator.id} value={arbitrator.id.toString()}>
                    {arbitrator.display_name || `${arbitrator.first_name} ${arbitrator.last_name}`}
                  </SelectItem>
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-gray-500">
                  No users available
                </div>
              )}
            </SelectContent>
          </Select>
          {users.length === 0 && (
            <p className="text-xs text-gray-500 mt-1">
              No users available. Please add users in the Users section.
            </p>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          These users will be assigned to handle the translation and review tasks for this job.
        </p>
      </div>
    </div>
  )
} 