"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Upload, FileText, X } from "lucide-react"
import { uploadDocument } from "@/services/jobService" // Adjust the import path as necessary


import Papa from "papaparse";
import * as XLSX from "xlsx";

function readHeaders(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const ext = file.name.toLowerCase();
    const reader = new FileReader();

    if (ext.endsWith(".csv") || ext.endsWith(".tsv")) {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const delimiter = ext.endsWith(".tsv") ? "\t" : ",";
        Papa.parse(text, {
          delimiter,
          preview: 1,
          complete: (results) => {
            resolve(results.data[0] as string[]);
          },
          error: (err) => reject(err),
        });
      };
      reader.readAsText(file);
    } else if (ext.endsWith(".xlsx")) {
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const headers = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })[0] as string[];
        resolve(headers);
      };
      reader.readAsArrayBuffer(file);
    } else {
      resolve([]); // Not a tabular file
    }
  });
}


interface FileUploadStepProps {
  data: {
    file: File | null
    sourceColumn: string
    targetColumn: string
    includeHiddenRows: boolean
    excludeLocked: boolean
    headers: string[]
    uploadedFileId?: number
    selectedSheet?: string
    sheets?: string[]
  }
  onChange: (data: any) => void
  jobId: number
}

export function FileUploadStep({ data, onChange, jobId }: FileUploadStepProps) {
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const acceptedFormats = [".mqxliff", ".mxliff", ".sdlxliff", ".xlsx", ".csv", ".tsv"]
  const needsColumnMapping =
    data.file && [".xlsx", ".csv", ".tsv"].some((ext) => data.file?.name.toLowerCase().endsWith(ext.substring(1)))

  const isXliffFile =
    data.file &&
    [".mqxliff", ".mxliff", ".sdlxliff"].some((ext) => data.file?.name.toLowerCase().endsWith(ext.substring(1)))

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFileSelect(files[0])
    }
  }

  const handleFileSelect = async (file: File) => {
    setUploading(true)
    setUploadError(null)
    setUploadProgress(0)

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Read headers for column mapping
      let headers: string[] = []
      if (/\.(csv|tsv|xlsx)$/i.test(file.name)) {
        headers = await readHeaders(file)
      }

      // Upload file to server
      const uploadRes = await uploadDocument(file)
      const uploadedFileId = uploadRes?.data?.id || uploadRes?.id
      const sheets = uploadRes?.data?.sheets || uploadRes?.sheets || []

      if (!uploadedFileId) {
        throw new Error("Failed to get uploaded file ID")
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Update form data with uploaded file info
      onChange({
        ...data,
        file,
        headers: headers || [],
        sourceColumn: "",
        targetColumn: "",
        excludeLocked: false,
        uploadedFileId: uploadedFileId,
        sheets: sheets,
        selectedSheet: sheets.length > 0 ? sheets[0] : undefined,
      })
    } catch (err) {
      console.error('File upload error:', err)
      setUploadError("Failed to upload file. Please try again.")
      setUploadProgress(0);
    } finally {
      setUploading(false)
    }
  }


  const removeFile = () => {
    // Reset all upload-related state
    setUploading(false)
    setUploadProgress(0)
    setUploadError(null)
    
    onChange({
      ...data,
      file: null,
      headers: [],
      sourceColumn: "",
      targetColumn: "",
      excludeLocked: false,
      uploadedFileId: undefined,
      sheets: [],
      selectedSheet: undefined,
    })
  }

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Upload File</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {uploadError && (
          <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mb-2 text-xs">
            {uploadError}
          </div>
        )}
        {saveError && (
          <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded mb-2 text-xs">
            {saveError}
          </div>
        )}
        {saveSuccess && (
          <div className="bg-green-50 border border-green-400 text-green-700 px-4 py-2 rounded mb-2 text-xs">
            Source file saved successfully!
          </div>
        )}
        {!data.file ? (
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive ? "border-[#35b083] bg-[#35b083]/5" : "border-gray-300"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-900 mb-1">
              Drop your file here, or{" "}
              <label className="text-[#35b083] cursor-pointer hover:underline">
                browse
                <input
                  type="file"
                  className="hidden"
                  accept={acceptedFormats.join(",")}
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  disabled={uploading}
                />
              </label>
            </p>
            <p className="text-xs text-gray-500">Supported formats: {acceptedFormats.join(", ")}</p>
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
          <div className="border rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#35b083]" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{data.file.name}</p>
                  <p className="text-xs text-gray-500">{(data.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  {uploading && (
                    <div className="flex items-center gap-1 mt-1">
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#35b083]"></div>
                      <p className="text-xs text-blue-600">Uploading...</p>
                    </div>
                  )}
                  {data.uploadedFileId && !uploading && (
                    <p className="text-xs text-green-600">✓ Uploaded (ID: {data.uploadedFileId})</p>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={removeFile} className="h-6 w-6 rounded-md">
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}

        {needsColumnMapping && data.headers.length > 0 && (
          <div className="space-y-3 border-t pt-3">
            <h4 className="text-sm font-medium text-gray-900">Column Mapping</h4>

            {/* Sheet Selection */}
            {data.sheets && data.sheets.length > 1 && (
              <div>
                <Label className="text-sm font-medium">Select Sheet *</Label>
                <Select 
                  value={data.selectedSheet} 
                  onValueChange={(value) => onChange({ ...data, selectedSheet: value })}
                >
                  <SelectTrigger className="mt-1 h-8 rounded-md">
                    <SelectValue placeholder="Select sheet" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.sheets.map((sheet) => (
                      <SelectItem key={sheet} value={sheet}>
                        {sheet}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium">Source Column *</Label>
                <Select value={data.sourceColumn} onValueChange={(value) => onChange({ ...data, sourceColumn: value })}>
                  <SelectTrigger className="mt-1 h-8 rounded-md">
                    <SelectValue placeholder="Select source column" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.headers.map((header) => (
                      <SelectItem key={header} value={header}>
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Target Column *</Label>
                <Select value={data.targetColumn} onValueChange={(value) => onChange({ ...data, targetColumn: value })}>
                  <SelectTrigger className="mt-1 h-8 rounded-md">
                    <SelectValue placeholder="Select target column" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.headers.map((header) => (
                      <SelectItem key={header} value={header}>
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Additional Options */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="excludeLocked"
                  checked={data.excludeLocked}
                  onCheckedChange={(checked) => onChange({ ...data, excludeLocked: checked as boolean })}
                />
                <Label htmlFor="excludeLocked" className="text-sm">
                  Exclude Locked Segments
                </Label>
              </div>
            </div>

            <div className="pt-2">
              <Button
                className="bg-[#35b083] hover:bg-[#2d9970] h-8 rounded-md text-xs"
                onClick={() => {
                  // This button is now only for saving the source file locally
                  // The actual API call will happen at the final submission
                  setSaving(true);
                  setSaveError(null);
                  setSaveSuccess(false);
                  try {
                    if (!data.uploadedFileId || !data.sourceColumn || !data.targetColumn) {
                      setSaveError("Please upload a file and select both source and target columns.");
                      setSaving(false);
                      return;
                    }
                    // No API call here, just update state
                    setSaveSuccess(true);
                  } catch (err) {
                    setSaveError("Failed to save source file. Please try again.");
                  } finally {
                    setSaving(false);
                  }
                }}
                disabled={saving || !data.uploadedFileId || !data.sourceColumn || !data.targetColumn}
              >
                {saving ? "Saving..." : "Save Source File"}
              </Button>
            </div>
          </div>
        )}

        {isXliffFile && (
          <div className="space-y-3 border-t pt-3">
            <h4 className="text-sm font-medium text-gray-900">XLIFF Options</h4>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="excludeLocked"
                checked={data.excludeLocked}
                onCheckedChange={(checked) => onChange({ ...data, excludeLocked: checked as boolean })}
              />
              <Label htmlFor="excludeLocked" className="text-sm">
                Exclude locked segments
              </Label>
            </div>
            <p className="text-xs text-gray-500">
              When enabled, locked segments in the XLIFF file will be excluded from processing
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
