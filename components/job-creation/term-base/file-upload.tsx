"use client"

import { useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Upload, FileText, X } from "lucide-react"

interface FileUploadProps {
  isActive: boolean
  file: File | null
  uploading: boolean
  uploadProgress?: number
  uploadedFileId?: string | number
  onFileSelect: (file: File) => void
  onRemoveFile: () => void
}

export function FileUpload({ 
  isActive, 
  file, 
  uploading, 
  uploadProgress = 0,
  uploadedFileId, 
  onFileSelect, 
  onRemoveFile 
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  if (!isActive) return null

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      onFileSelect(e.target.files[0])
    }
  }

  const handleRemoveFile = () => {
    // Reset the file input value
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    onRemoveFile()
  }

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Upload Glossary File *</CardTitle>
      </CardHeader>
      <CardContent>
        {!file ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900 mb-1">
              Drop your Excel file here, or{" "}
              <label className="text-[#35b083] cursor-pointer hover:underline">
                browse
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".xlsx,.csv,.tsv"
                  onChange={handleFileInput}
                  disabled={uploading}
                />
              </label>
            </p>
            <p className="text-xs text-gray-500">Supports Excel (.xlsx), CSV, and TSV files</p>
            {uploading && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Uploading...</span>
                  <span className="text-[#35b083] font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-[#35b083] h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="border rounded-lg p-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#35b083]" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  {uploading && (
                    <div className="flex items-center gap-1 mt-1">
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#35b083]"></div>
                      <p className="text-xs text-blue-600">Uploading...</p>
                    </div>
                  )}
                  {uploadedFileId && !uploading && (
                    <p className="text-xs text-green-600">✓ Uploaded (ID: {uploadedFileId})</p>
                  )}
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleRemoveFile} 
                className="h-5 w-5 rounded-md"
                disabled={uploading}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
