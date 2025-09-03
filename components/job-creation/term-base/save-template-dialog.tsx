"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SaveTemplateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  templateName: string
  templateDescription: string
  onTemplateNameChange: (value: string) => void
  onTemplateDescriptionChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
  saving: boolean
  error?: string
  success?: boolean
  fileName?: string
  sourceHeader?: string
  targetHeader?: string
}

export function SaveTemplateDialog({
  open,
  onOpenChange,
  templateName,
  templateDescription,
  onTemplateNameChange,
  onTemplateDescriptionChange,
  onSave,
  onCancel,
  saving,
  error,
  success,
  fileName,
  sourceHeader,
  targetHeader
}: SaveTemplateDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save Glossary</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Glossary Name</Label>
            <Input
              value={templateName}
              onChange={(e) => onTemplateNameChange(e.target.value)}
              placeholder="Enter glossary name"
              className="mt-1 h-10 rounded-md"
            />
          </div>
          <div>
            <Label className="text-sm font-medium">Description</Label>
            <Input
              value={templateDescription}
              onChange={(e) => onTemplateDescriptionChange(e.target.value)}
              placeholder="Brief description of this term base"
              className="mt-1 h-10 rounded-md"
            />
          </div>
          <div>
            <Label className="text-sm font-medium">Configuration Preview</Label>
            <div className="mt-1 p-2 bg-gray-50 rounded-md text-xs text-gray-600">
              <div>
                <strong>File:</strong> {fileName}
              </div>
              <div>
                <strong>Source:</strong> {sourceHeader}
              </div>
              <div>
                <strong>Target:</strong> {targetHeader}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel} className="h-8 rounded-md">
              Cancel
            </Button>
            <Button
              onClick={onSave}
              disabled={!templateName.trim() || saving}
              className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md"
            >
              {saving ? "Saving..." : "Save Glossary"}
            </Button>
          </div>
          {error && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mt-2 text-xs">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mt-2 text-xs">
              Glossary saved successfully!
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
