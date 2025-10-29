"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Check, ChevronsUpDown, Users } from "lucide-react"
import { getUsers } from "@/services/userService"
import { User } from '@/types/user.types'
import { cn } from "@/lib/utils"

interface HumansConfigStepProps {
  data: {
    translator: string | number
    reviewer: string | number
    arbitrator: string | number
  }
  onChange: (data: any) => void
}

export function WorkflowStep({ data, onChange }: HumansConfigStepProps) {
  // Separate user lists for each input
  const [reviewerUsers, setReviewerUsers] = useState<User[]>([])
  const [translatorUsers, setTranslatorUsers] = useState<User[]>([])
  const [arbitratorUsers, setArbitratorUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Search states for each user input
  const [reviewerOpen, setReviewerOpen] = useState(false)
  const [translatorOpen, setTranslatorOpen] = useState(false)
  const [arbitratorOpen, setArbitratorOpen] = useState(false)
  const [reviewerSearch, setReviewerSearch] = useState("")
  const [translatorSearch, setTranslatorSearch] = useState("")
  const [arbitratorSearch, setArbitratorSearch] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  
  // Separate search timeouts for each input
  const [reviewerSearchTimeout, setReviewerSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  const [translatorSearchTimeout, setTranslatorSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  const [arbitratorSearchTimeout, setArbitratorSearchTimeout] = useState<NodeJS.Timeout | null>(null)

  // Fetch users with search for specific input type
  const fetchUsers = async (searchQuery = "", userType: 'reviewer' | 'translator' | 'arbitrator') => {
    try {
      setIsSearching(true)
      const response = await getUsers(searchQuery)
      console.log(`${userType} Users API response:`, response)
      console.log(`${userType} Users data:`, response.data)
      
      // Update the specific user list based on type
      switch (userType) {
        case 'reviewer':
          setReviewerUsers(response.data || [])
          break
        case 'translator':
          setTranslatorUsers(response.data || [])
          break
        case 'arbitrator':
          setArbitratorUsers(response.data || [])
          break
      }
      } catch (err) {
      console.error(`Failed to fetch ${userType} users:`, err)
        setError('Failed to load users. Please try again.')
      } finally {
      setIsSearching(false)
        setLoading(false)
      }
    }

  // Search users with debounce for specific input type
  const searchUsers = async (searchQuery: string, userType: 'reviewer' | 'translator' | 'arbitrator') => {
    // Clear existing timeout for this specific input
    const timeoutState = userType === 'reviewer' ? reviewerSearchTimeout : 
                        userType === 'translator' ? translatorSearchTimeout : arbitratorSearchTimeout
    const setTimeoutState = userType === 'reviewer' ? setReviewerSearchTimeout : 
                           userType === 'translator' ? setTranslatorSearchTimeout : setArbitratorSearchTimeout
    
    if (timeoutState) {
      clearTimeout(timeoutState)
    }
    
    // Set new timeout
    const timeout = setTimeout(() => {
      fetchUsers(searchQuery, userType)
    }, 300)
    
    setTimeoutState(timeout)
  }

  useEffect(() => {
    // Fetch initial users for all inputs
    fetchUsers("", 'reviewer')
    fetchUsers("", 'translator')
    fetchUsers("", 'arbitrator')
  }, [])

  // Show all users (no role filtering) - keeping for backward compatibility
  const fallbackTranslators = translatorUsers
  const fallbackReviewers = reviewerUsers
  
  console.log('Reviewer users:', reviewerUsers)
  console.log('Translator users:', translatorUsers)
  console.log('Arbitrator users:', arbitratorUsers)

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
          <Label className="text-sm font-medium text-gray-700">Select Reviewer</Label>
          <Popover open={reviewerOpen} onOpenChange={(open) => {
            setReviewerOpen(open)
            if (open) {
              // Reset other searches and close other popovers
              if (translatorSearchTimeout) clearTimeout(translatorSearchTimeout)
              if (arbitratorSearchTimeout) clearTimeout(arbitratorSearchTimeout)
              setTranslatorSearch("")
              setArbitratorSearch("")
              setTranslatorOpen(false)
              setArbitratorOpen(false)
              // Restore full lists for others
              fetchUsers("", 'translator')
              fetchUsers("", 'arbitrator')
            }
          }}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={reviewerOpen}
                className="mt-2 w-full justify-between h-10 rounded-md"
              >
                {data.reviewer
                  ? reviewerUsers.find((user) => user.id.toString() === data.reviewer?.toString())?.display_name || 
                    reviewerUsers.find((user) => user.id.toString() === data.reviewer?.toString())?.first_name + " " + 
                    reviewerUsers.find((user) => user.id.toString() === data.reviewer?.toString())?.last_name
                  : "Choose a reviewer"}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" style={{ zIndex: 9999 }}>
              <Command shouldFilter={false}>
                <CommandInput
                  placeholder="Search reviewers..."
                  value={reviewerSearch}
                  onValueChange={(value) => {
                    setReviewerSearch(value)
                    searchUsers(value, 'reviewer')
                  }}
                  className="h-9"
                />
                <CommandList className="max-h-[300px] overflow-y-auto" style={{ maxHeight: '300px' }}>
                  <CommandEmpty>No reviewers found.</CommandEmpty>
                  <CommandGroup>
                    {reviewerUsers.map((user) => (
                      <CommandItem
                        key={user.id}
                        value={user.display_name || `${user.first_name} ${user.last_name}`}
                        onSelect={() => {
                          onChange({ ...data, reviewer: user.id.toString() })
                          setReviewerOpen(false)
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            data.reviewer?.toString() === user.id.toString() ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {user.display_name || `${user.first_name} ${user.last_name}`}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700">Select Translator</Label>
          <Popover open={translatorOpen} onOpenChange={(open) => {
            setTranslatorOpen(open)
            if (open) {
              // Reset other searches and close other popovers
              if (reviewerSearchTimeout) clearTimeout(reviewerSearchTimeout)
              if (arbitratorSearchTimeout) clearTimeout(arbitratorSearchTimeout)
              setReviewerSearch("")
              setArbitratorSearch("")
              setReviewerOpen(false)
              setArbitratorOpen(false)
              // Restore full lists for others
              fetchUsers("", 'reviewer')
              fetchUsers("", 'arbitrator')
            }
          }}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={translatorOpen}
                className="mt-2 w-full justify-between h-10 rounded-md"
              >
                {data.translator
                  ? translatorUsers.find((user) => user.id.toString() === data.translator?.toString())?.display_name || 
                    translatorUsers.find((user) => user.id.toString() === data.translator?.toString())?.first_name + " " + 
                    translatorUsers.find((user) => user.id.toString() === data.translator?.toString())?.last_name
                  : "Choose a translator"}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" style={{ zIndex: 9999 }}>
              <Command shouldFilter={false}>
                <CommandInput
                  placeholder="Search translators..."
                  value={translatorSearch}
                  onValueChange={(value) => {
                    setTranslatorSearch(value)
                    searchUsers(value, 'translator')
                  }}
                  className="h-9"
                />
                <CommandList className="max-h-[300px] overflow-y-auto" style={{ maxHeight: '300px' }}>
                  <CommandEmpty>No translators found.</CommandEmpty>
                  <CommandGroup>
                    {translatorUsers.map((user) => (
                      <CommandItem
                        key={user.id}
                        value={user.display_name || `${user.first_name} ${user.last_name}`}
                        onSelect={() => {
                          onChange({ ...data, translator: user.id.toString() })
                          setTranslatorOpen(false)
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            data.translator?.toString() === user.id.toString() ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {user.display_name || `${user.first_name} ${user.last_name}`}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700">Select Arbitrator</Label>
          <Popover open={arbitratorOpen} onOpenChange={(open) => {
            setArbitratorOpen(open)
            if (open) {
              // Reset other searches and close other popovers
              if (reviewerSearchTimeout) clearTimeout(reviewerSearchTimeout)
              if (translatorSearchTimeout) clearTimeout(translatorSearchTimeout)
              setReviewerSearch("")
              setTranslatorSearch("")
              setReviewerOpen(false)
              setTranslatorOpen(false)
              // Restore full lists for others
              fetchUsers("", 'reviewer')
              fetchUsers("", 'translator')
            }
          }}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={arbitratorOpen}
                className="mt-2 w-full justify-between h-10 rounded-md"
              >
                {data.arbitrator
                  ? arbitratorUsers.find((user) => user.id.toString() === data.arbitrator?.toString())?.display_name || 
                    arbitratorUsers.find((user) => user.id.toString() === data.arbitrator?.toString())?.first_name + " " + 
                    arbitratorUsers.find((user) => user.id.toString() === data.arbitrator?.toString())?.last_name
                  : "Choose an arbitrator"}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" style={{ zIndex: 9999 }}>
              <Command shouldFilter={false}>
                <CommandInput
                  placeholder="Search arbitrators..."
                  value={arbitratorSearch}
                  onValueChange={(value) => {
                    setArbitratorSearch(value)
                    searchUsers(value, 'arbitrator')
                  }}
                  className="h-9"
                />
                <CommandList className="max-h-[300px] overflow-y-auto" style={{ maxHeight: '300px' }}>
                  <CommandEmpty>No arbitrators found.</CommandEmpty>
                  <CommandGroup>
                    {arbitratorUsers.map((user) => (
                      <CommandItem
                        key={user.id}
                        value={user.display_name || `${user.first_name} ${user.last_name}`}
                        onSelect={() => {
                          onChange({ ...data, arbitrator: user.id.toString() })
                          setArbitratorOpen(false)
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            data.arbitrator?.toString() === user.id.toString() ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {user.display_name || `${user.first_name} ${user.last_name}`}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {arbitratorUsers.length === 0 && (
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