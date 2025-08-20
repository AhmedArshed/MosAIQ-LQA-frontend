"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AdvancedSettingsStepProps {
  data: any
  onChange: (data: any) => void
}

export function AdvancedSettingsStep({ data, onChange }: AdvancedSettingsStepProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">Advanced Settings</CardTitle>
        <p className="text-sm text-gray-600">
          Configure advanced options for your job (coming soon)
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Placeholder for future advanced settings */}
          <div className="text-center py-12">
            <div className="text-gray-400 text-sm">
              Advanced settings will be available here soon
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 