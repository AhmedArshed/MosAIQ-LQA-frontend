"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TermBase } from "@/services/jobService"
import { ClientDate } from "@/components/ClientDate"

interface ExistingTermBasesProps {
  isActive: boolean
  selectedTermBase: string
  onSelectTermBase: (value: string) => void
  availableTermBases: TermBase[]
  loadingTermBases: boolean
}

export function ExistingTermBases({ 
  isActive, 
  selectedTermBase, 
  onSelectTermBase, 
  availableTermBases, 
  loadingTermBases 
}: ExistingTermBasesProps) {
  if (!isActive) return null

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Select Existing Glossary (Optional)</CardTitle>
        <p className="text-xs text-gray-500 mt-1">
          Selecting a glossary will automatically set the source and target languages for this job
        </p>
      </CardHeader>
      <CardContent>
        {loadingTermBases ? (
          <div className="h-8 rounded-md border border-gray-300 bg-gray-50 flex items-center px-3">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083] mr-2"></div>
            <span className="text-sm text-gray-500">Loading term bases...</span>
          </div>
        ) : availableTermBases.length > 0 ? (
          <Select value={selectedTermBase} onValueChange={onSelectTermBase}>
            <SelectTrigger 
              className="h-10 rounded-md justify-start text-left [&>svg]:hidden [&_svg]:hidden [&_[data-lucide]]:hidden [&_svg[data-lucide]]:hidden [&>div]:hidden"
              style={{ paddingRight: '12px' }}
            >
              <SelectValue placeholder="Choose an existing glossary" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="clear">
                <div className="flex flex-col">
                  <span className="font-medium text-gray-500">-- Clear Selection --</span>
                  <span className="text-xs text-gray-400">Upload a new glossary file</span>
                </div>
              </SelectItem>
              {availableTermBases.map((termBase) => (
                <SelectItem key={termBase.id} value={termBase.id.toString()}>
                  <div className="flex flex-col">
                    <span className="font-medium">{termBase.name}</span>
                    <span className="text-xs text-gray-500">
                      {termBase.source_language} {termBase.target_language}
                    </span>
                    <span className="text-xs text-gray-400">
                      Created: <ClientDate date={termBase.created_at} format="short" /> by {termBase.created_by}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="p-3 border border-gray-300 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-500">No glossaries available for this language pair</p>
            <p className="text-xs text-gray-400 mt-1">Upload a glossary file to get started</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
