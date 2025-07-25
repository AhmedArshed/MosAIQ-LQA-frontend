"use client"

import React, { useState } from "react"
import { LocaleCodeEnum } from "@/types/locale"
import { LocaleSelect, GroupedLocaleSelect } from "@/components/ui/locale-select"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

export function LocaleSelectExample() {
  const [selectedLocale, setSelectedLocale] = useState<LocaleCodeEnum>(LocaleCodeEnum.EN_US)
  const [groupedLocale, setGroupedLocale] = useState<LocaleCodeEnum>(LocaleCodeEnum.FR_FR)

  const handleSave = () => {
    console.log("Selected locale:", selectedLocale) // Will log "en_US"
    console.log("Grouped locale:", groupedLocale) // Will log "fr_FR"
    
    // Example of how the value is saved to backend/state
    const userData = {
      locale: selectedLocale, // This will be "en_US" format
      // other user data...
    }
    
    alert(`Locale saved as: ${selectedLocale}`)
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Simple Locale Select</CardTitle>
          <CardDescription>
            Select a locale. The value will be saved as locale code (e.g., "en_US")
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Preferred Locale</Label>
            <LocaleSelect
              value={selectedLocale}
              onValueChange={setSelectedLocale}
              placeholder="Choose your locale"
              className="mt-1"
              showFlag={true}
            />
            <p className="text-xs text-gray-500 mt-1">
              Current value: <code className="bg-gray-100 px-1 rounded">{selectedLocale}</code>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grouped Locale Select</CardTitle>
          <CardDescription>
            Locales grouped by language for better organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Grouped Locale Selection</Label>
            <GroupedLocaleSelect
              value={groupedLocale}
              onValueChange={setGroupedLocale}
              placeholder="Choose from grouped locales"
              className="mt-1"
              showFlag={true}
            />
            <p className="text-xs text-gray-500 mt-1">
              Current value: <code className="bg-gray-100 px-1 rounded">{groupedLocale}</code>
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button onClick={handleSave} className="bg-[#35b083] hover:bg-[#2d9970]">
          Save Locales
        </Button>
        <Button 
          variant="outline" 
          onClick={() => {
            setSelectedLocale(LocaleCodeEnum.EN_US)
            setGroupedLocale(LocaleCodeEnum.FR_FR)
          }}
        >
          Reset to Defaults
        </Button>
      </div>

      <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium mb-2">How it works:</h4>
        <ul className="space-y-1 text-xs">
          <li>• The component uses <code>LocaleCodeEnum</code> for type safety</li>
          <li>• Values are saved in format: "en_US", "fr_FR", "de_DE", etc.</li>
          <li>• Displays user-friendly names with flags</li>
          <li>• Supports both simple and grouped layouts</li>
          <li>• Fully typed with TypeScript</li>
        </ul>
      </div>
    </div>
  )
}
