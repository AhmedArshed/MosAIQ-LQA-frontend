"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

interface TermBaseConfigProps {
  isActive: boolean
  onToggle: (checked: boolean) => void
  project: {
    id: number
    client: {
      id: number
    }
    source_languages: Array<{ id: number; name: string; code: string }>
    target_languages: Array<{ id: number; name: string; code: string }>
  }
}

export function TermBaseConfig({ isActive, onToggle, project }: TermBaseConfigProps) {
  const sourceLanguage = project?.source_languages?.[0]
  const targetLanguage = project?.target_languages?.[0]

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Term Base Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Active/Inactive Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium">Enable Term Base</Label>
            <p className="text-xs text-gray-500 mt-1">Use terminology database for enhanced translation accuracy</p>
          </div>
          <Switch checked={isActive} onCheckedChange={onToggle} />
        </div>

        {/* Project Data Validation - Only shown when term base is active */}
        {isActive && (
          <>
            {(!project || !project.client || !sourceLanguage || !targetLanguage) && (
              <div className="border-t pt-4">
                <div className="bg-yellow-50 border border-yellow-400 text-yellow-700 px-4 py-3 rounded text-sm">
                  <strong>Warning:</strong> Project information is incomplete. Please ensure the project has client information and both source and target languages configured.
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
