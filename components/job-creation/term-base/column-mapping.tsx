"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save } from "lucide-react"

interface ColumnMappingProps {
  isActive: boolean
  file: File | null
  headers: string[]
  sourceHeader: string
  targetHeader: string
  uploading: boolean
  onSourceHeaderChange: (value: string) => void
  onTargetHeaderChange: (value: string) => void
  onSaveTemplate: () => void
  saveError?: string
  saveSuccess?: boolean
}

export function ColumnMapping({ 
  isActive, 
  file, 
  headers, 
  sourceHeader, 
  targetHeader, 
  uploading, 
  onSourceHeaderChange, 
  onTargetHeaderChange, 
  onSaveTemplate,
  saveError,
  saveSuccess
}: ColumnMappingProps) {
  if (!isActive || !file) return null

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Column Mapping</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-sm font-medium">Source Column *</Label>
            {headers.length > 0 ? (
              <Select value={sourceHeader} onValueChange={onSourceHeaderChange}>
                <SelectTrigger className="mt-1 h-10 rounded-md">
                  <SelectValue placeholder="Select source column" />
                </SelectTrigger>
                <SelectContent>
                  {headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="mt-1 h-8 rounded-md border border-gray-300 bg-gray-50 flex items-center px-3">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083] mr-2"></div>
                <span className="text-sm text-gray-500">Loading columns...</span>
              </div>
            )}
          </div>

          <div>
            <Label className="text-sm font-medium">Target Column *</Label>
            {headers.length > 0 ? (
              <Select value={targetHeader} onValueChange={onTargetHeaderChange}>
                <SelectTrigger className="mt-1 h-10 rounded-md">
                  <SelectValue placeholder="Select target column" />
                </SelectTrigger>
                <SelectContent>
                  {headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="mt-1 h-8 rounded-md border border-gray-300 bg-gray-50 flex items-center px-3">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#35b083] mr-2"></div>
                <span className="text-sm text-gray-500">Loading columns...</span>
              </div>
            )}
          </div>
        </div>

        {/* Save Template Button */}
        <div className="pt-2">
          <Button
            className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md text-xs"
            onClick={onSaveTemplate}
            disabled={!sourceHeader || !targetHeader || uploading || headers.length === 0}
          >
            <Save className="w-4 h-4 mr-2" />
            {uploading ? "Uploading..." : headers.length === 0 ? "Loading columns..." : "Save as Glossary"}
          </Button>
          {saveError && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mt-2 text-xs">
              {saveError}
            </div>
          )}
          {saveSuccess && (
            <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mt-2 text-xs">
              Glossary config saved successfully!
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
