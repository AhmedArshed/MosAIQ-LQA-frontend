"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Users, Plus, CheckCircle, Clock, AlertCircle, UserCheck, Search, Mail, Star, X } from "lucide-react"

interface VendorAssignment {
  id: string
  name: string
  email: string
  assignedTasks: number
  reviewedTasks: number
  status: "pending" | "in-progress" | "completed"
  assignedDate: string
}

interface VendorAssignmentProps {
  totalTasks: number
  assignment: VendorAssignment | null
  assignmentStage: string
  onAssignVendor: (assigneeData: any) => void
  onRemoveVendor: () => void
}

const translators = [
  { id: "t1", name: "Marie Dubois", email: "marie@translators.com", languages: ["French", "Spanish"], rating: 4.9 },
  { id: "t2", name: "Hans Mueller", email: "hans@translators.com", languages: ["German", "Dutch"], rating: 4.8 },
  {
    id: "t3",
    name: "Sofia Rodriguez",
    email: "sofia@translators.com",
    languages: ["Spanish", "Portuguese"],
    rating: 4.7,
  },
  { id: "t4", name: "Yuki Tanaka", email: "yuki@translators.com", languages: ["Japanese", "Korean"], rating: 4.9 },
]

const reviewers = [
  { id: "r1", name: "Sarah Johnson", email: "sarah@reviewers.com", speciality: "Technical", rating: 4.8 },
  { id: "r2", name: "Marco Rossi", email: "marco@reviewers.com", speciality: "Legal", rating: 4.9 },
  { id: "r3", name: "Anna Schmidt", email: "anna@reviewers.com", speciality: "Marketing", rating: 4.7 },
  { id: "r4", name: "Carlos Garcia", email: "carlos@reviewers.com", speciality: "Medical", rating: 4.8 },
]

export function VendorAssignment({
  totalTasks,
  assignment,
  assignmentStage,
  onAssignVendor,
  onRemoveVendor,
}: VendorAssignmentProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedAssignee, setSelectedAssignee] = useState("")
  const [showAssignForm, setShowAssignForm] = useState(false)

  const isTranslator = assignmentStage === "Translator"
  const isReviewer = assignmentStage.includes("Reviewer")
  const assigneeList = isTranslator ? translators : reviewers

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "in-progress":
        return <Clock className="w-4 h-4 text-blue-600" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  const handleAssign = () => {
    if (selectedAssignee) {
      const assigneeData = assigneeList.find((person) => person.id === selectedAssignee)
      if (assigneeData) {
        onAssignVendor(assigneeData)
        setSelectedAssignee("")
        setShowAssignForm(false)
        setSearchQuery("")
      }
    }
  }

  const getFilteredAssignees = () => {
    return assigneeList.filter(
      (person) =>
        person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        person.email.toLowerCase().includes(searchQuery.toLowerCase()),
    )
  }

  // Don't show the component if there's no assignment stage
  if (!assignmentStage) {
    return null
  }

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4" />
            {assignmentStage} Assignment
            {!assignment && <Badge className="bg-orange-100 text-orange-800 text-xs h-4 px-2">Action Required</Badge>}
          </CardTitle>
          {!assignment && !showAssignForm && (
            <Button
              variant="outline"
              size="sm"
              className="h-6 text-xs bg-transparent rounded-md"
              onClick={() => setShowAssignForm(true)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Assign {assignmentStage}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Assignment Form */}
        {showAssignForm && !assignment && (
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium">Assign {assignmentStage} to Job</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowAssignForm(false)
                  setSelectedAssignee("")
                  setSearchQuery("")
                }}
                className="h-6 w-6 p-0"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder={`Search ${assignmentStage.toLowerCase()}s by name or email...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-8"
              />
            </div>

            {/* Available Assignees */}
            <div className="mb-4">
              <label className="text-xs font-medium text-gray-600 mb-2 block">
                Available {assignmentStage}s ({getFilteredAssignees().length})
              </label>
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                {getFilteredAssignees().map((person) => (
                  <div
                    key={person.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-all hover:border-[#35b083] ${
                      selectedAssignee === person.id
                        ? "border-[#35b083] bg-[#35b083]/5"
                        : "border-gray-200 hover:shadow-sm"
                    }`}
                    onClick={() => setSelectedAssignee(person.id)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-900">{person.name}</div>
                        <div className="text-xs text-gray-500">{person.email}</div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-yellow-600">
                        <Star className="w-3 h-3 fill-current" />
                        {(person as any).rating}
                      </div>
                    </div>

                    {isTranslator && (
                      <div className="text-xs text-blue-600 mb-1">
                        <strong>Languages:</strong> {(person as any).languages.join(", ")}
                      </div>
                    )}

                    {isReviewer && (
                      <div className="text-xs text-blue-600 mb-1">
                        <strong>Specialty:</strong> {(person as any).speciality}
                      </div>
                    )}

                    {selectedAssignee === person.id && (
                      <div className="text-xs text-[#35b083] font-medium">✓ Selected</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Assignee Preview */}
            {selectedAssignee && (
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Assignment Email Preview</span>
                </div>
                <div className="text-sm text-blue-800 space-y-1">
                  <div>
                    <strong>To:</strong> {getFilteredAssignees().find((p) => p.id === selectedAssignee)?.email}
                  </div>
                  <div>
                    <strong>Subject:</strong> New {assignmentStage} Assignment
                  </div>
                  <div className="text-xs text-blue-700 bg-blue-100 p-2 rounded">
                    Assignment email will include job details, deadline, and platform access instructions.
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAssignForm(false)
                  setSelectedAssignee("")
                  setSearchQuery("")
                }}
                className="h-8 text-xs rounded-md bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssign}
                disabled={!selectedAssignee}
                className="bg-[#35b083] hover:bg-[#2d9970] h-8 text-xs rounded-md"
              >
                <Mail className="w-3 h-3 mr-1" />
                Execute & Send Email
              </Button>
            </div>
          </div>
        )}

        {/* Current Assignment or Empty State */}
        {assignment ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium">Assigned {assignmentStage}</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={onRemoveVendor}
                className="h-6 text-xs bg-transparent rounded-md text-red-600 hover:text-red-700"
              >
                Remove Assignment
              </Button>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getStatusIcon(assignment.status)}
                  <div>
                    <div className="text-sm font-medium text-gray-900">{assignment.name}</div>
                    <div className="text-xs text-gray-500">{assignment.email}</div>
                  </div>
                </div>
                <Badge className={`text-xs h-5 px-2 rounded-md ${getStatusColor(assignment.status)}`}>
                  {assignment.status}
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Review Progress</span>
                  <span>
                    {assignment.reviewedTasks}/{assignment.assignedTasks} tasks completed
                  </span>
                </div>
                <Progress value={(assignment.reviewedTasks / assignment.assignedTasks) * 100} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Assigned: {assignment.assignedDate}</span>
                  <span>{Math.round((assignment.reviewedTasks / assignment.assignedTasks) * 100)}% complete</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          !showAssignForm && (
            <div className="text-center py-8 text-gray-500">
              <UserCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <h3 className="text-sm font-medium text-gray-900 mb-1">No {assignmentStage} Assigned</h3>
              <p className="text-xs text-gray-500 mb-4">
                Assign a {assignmentStage.toLowerCase()} to start the review process for this job's {totalTasks} tasks.
              </p>
              <Button
                onClick={() => setShowAssignForm(true)}
                className="bg-[#35b083] hover:bg-[#2d9970] h-8 text-xs rounded-md"
              >
                <Plus className="w-3 h-3 mr-1" />
                Assign {assignmentStage}
              </Button>
            </div>
          )
        )}
      </CardContent>
    </Card>
  )
}
