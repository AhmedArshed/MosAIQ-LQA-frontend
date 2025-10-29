"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, FileText, X, ChevronDown } from "lucide-react";
import { getLanguages } from "@/services/langService";
import { getProjectSourceLanguages, getProjectTargetLanguages } from "@/services/projectService";
import { uploadDocument } from "@/services/jobService";
import Papa from "papaparse";
import * as XLSX from "xlsx";

interface Language {
  id: string | number;
  name: string;
  code: string;
}

interface JobDetailsStepProps {
  data: {
    jobName: string;
    sourceLanguage: string | number;
    targetLanguage: string | number;
    file: File | null;
    sourceColumn: string;
    targetColumn: string;
    includeHiddenRows: boolean;
    excludeLocked: boolean;
    headers: string[];
    uploadedFileId?: number;
    selectedSheet?: string;
    sheets?: string[];
  };
  onChange: (data: any) => void;
  projectId?: number;
}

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

export function JobDetailsStep({ data, onChange, projectId }: JobDetailsStepProps) {
  const [sourceLanguages, setSourceLanguages] = useState<Language[]>([]);
  const [targetLanguages, setTargetLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceLanguageOpen, setSourceLanguageOpen] = useState(false);
  const [targetLanguageOpen, setTargetLanguageOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showJobTitle, setShowJobTitle] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);


  const acceptedFormats = [".mqxliff", ".mxliff", ".sdlxliff", ".xlsx", ".csv", ".tsv"];
  const needsColumnMapping =
    data.file && [".xlsx", ".csv", ".tsv"].some((ext) => data.file?.name.toLowerCase().endsWith(ext.substring(1)));

  const isXliffFile =
    data.file &&
    [".mqxliff", ".mxliff", ".sdlxliff"].some((ext) => data.file?.name.toLowerCase().endsWith(ext.substring(1)));

  // Check if all three fields are filled to show job title and auto-fill it
  useEffect(() => {
    const hasFile = data.file !== null && data.file !== undefined;
    const hasSourceLanguage = data.sourceLanguage && data.sourceLanguage !== "" && data.sourceLanguage !== "0";
    const hasTargetLanguage = data.targetLanguage && data.targetLanguage !== "" && data.targetLanguage !== "0";
    
    console.log('Job Title Show Condition:', { hasFile, hasSourceLanguage, hasTargetLanguage });
    
    if (hasFile && hasSourceLanguage && hasTargetLanguage) {
      setShowJobTitle(true);
      
      // Auto-fill job title if it's empty
      if (!data.jobName || data.jobName.trim() === "") {
        const sourceLang = sourceLanguages.find(lang => String(lang.id) === String(data.sourceLanguage))?.name || "Unknown";
        const targetLang = targetLanguages.find(lang => String(lang.id) === String(data.targetLanguage))?.name || "Unknown";
        const fileName = data.file?.name || "file";
        const fileNameWithoutExt = fileName.split('.').slice(0, -1).join('.') || fileName;
        
        const autoGeneratedTitle = `${sourceLang}/${targetLang} ${fileNameWithoutExt}`;
        onChange({ ...data, jobName: autoGeneratedTitle });
      }
    } else {
      setShowJobTitle(false);
    }
  }, [data.file, data.sourceLanguage, data.targetLanguage, sourceLanguages, targetLanguages, data.jobName, onChange]);

  useEffect(() => {
    if (!projectId) return;
    
    setLoading(true);
    Promise.all([
      getProjectSourceLanguages(projectId),
      getProjectTargetLanguages(projectId)
    ])
      .then(([sourceRes, targetRes]) => {
        setSourceLanguages(sourceRes.source_languages || []);
        setTargetLanguages(targetRes.target_languages || []);
        
        // Pre-select the source language if there's only one
        if (sourceRes.source_languages && sourceRes.source_languages.length === 1 && !data.sourceLanguage) {
          onChange({ ...data, sourceLanguage: sourceRes.source_languages[0].id });
        }
        
        setError(null);
      })
      .catch(() => {
        setError("Failed to load project languages");
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    setUploadProgress(0);
    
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

      // Read actual headers
      let headers: string[] = [];
      if (/\.(csv|tsv|xlsx)$/i.test(file.name)) {
        headers = await readHeaders(file);
      }
      
      // Upload file to server
      const uploadRes = await uploadDocument(file);
      const uploadedFileId = uploadRes?.data?.id || uploadRes?.id;
      const sheets = uploadRes?.data?.sheets || uploadRes?.sheets || [];

      if (!uploadedFileId) {
        throw new Error("Failed to get uploaded file ID");
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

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
      });
    } catch (err) {
      console.error('File upload error:', err);
      setUploadError("Failed to upload file. Please try again.");
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 1000); // Reset progress after 1 second
    }
  };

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
    });
  };

  return (
    <Card className="rounded-lg shadow-sm border-0 bg-white">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-gray-900">Job Details</CardTitle>
        <p className="text-sm text-gray-600">Upload your file and configure basic job settings</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Language Selection - Moved above file upload */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="sourceLanguage" className="text-sm font-medium text-gray-700">
              Source Language *
            </Label>
            <Popover open={sourceLanguageOpen} onOpenChange={setSourceLanguageOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={sourceLanguageOpen}
                  disabled={loading || !!error}
                  className="w-full justify-between h-10 rounded-lg border-gray-300 focus:border-[#35b083] focus:ring-[#35b083]"
                >
                  {data.sourceLanguage
                    ? sourceLanguages.find((lang) => String(lang.id) === String(data.sourceLanguage))?.name || "Select source language"
                    : loading ? "Loading languages..." : error ? error : "Select source language"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" style={{ zIndex: 9999 }}>
                <Command>
                  <CommandInput placeholder="Search source language..." className="h-9" />
                  <CommandList className="max-h-[300px] overflow-y-auto" style={{ maxHeight: '300px' }}>
                    <CommandEmpty>No language found.</CommandEmpty>
                    <CommandGroup>
                      {sourceLanguages.map((lang) => (
                        <CommandItem
                          key={lang.id}
                          value={lang.name}
                          disabled={String(lang.id) === String(data.targetLanguage)}
                          onSelect={() => {
                            onChange({ ...data, sourceLanguage: String(lang.id) })
                            setSourceLanguageOpen(false)
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              String(data.sourceLanguage) === String(lang.id) ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex items-center gap-2">
                            <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-mono">
                              {lang.code.toUpperCase()}
                            </span>
                            {lang.name}
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetLanguage" className="text-sm font-medium text-gray-700">
              Target Language *
            </Label>
            <Popover open={targetLanguageOpen} onOpenChange={setTargetLanguageOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={targetLanguageOpen}
                  disabled={loading || !!error}
                  className="w-full justify-between h-10 rounded-lg border-gray-300 focus:border-[#35b083] focus:ring-[#35b083]"
                >
                  {data.targetLanguage
                    ? targetLanguages.find((lang) => String(lang.id) === String(data.targetLanguage))?.name || "Select target language"
                    : loading ? "Loading languages..." : error ? error : "Select target language"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" style={{ zIndex: 9999 }}>
                <Command>
                  <CommandInput placeholder="Search target language..." className="h-9" />
                  <CommandList className="max-h-[300px] overflow-y-auto" style={{ maxHeight: '300px' }}>
                    <CommandEmpty>No target language found.</CommandEmpty>
                    <CommandGroup>
                      {targetLanguages.map((lang) => (
                        <CommandItem
                          key={lang.id}
                          value={lang.name}
                          onSelect={() => {
                            onChange({ ...data, targetLanguage: lang.id })
                            setTargetLanguageOpen(false)
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              String(data.targetLanguage) === String(lang.id) ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex items-center gap-2">
                            <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-mono">
                              {lang.code.toUpperCase()}
                            </span>
                            {lang.name}
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* File Upload Section */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-gray-700">Source File *</Label>
          {uploadError && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
              {uploadError}
            </div>
          )}
          {!data.file ? (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
                dragActive ? "border-[#35b083] bg-[#35b083]/5" : "border-gray-300 hover:border-gray-400"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="w-10 h-10 text-gray-400 mx-auto mb-4" />
              <p className="text-base font-medium text-gray-900 mb-2">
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
              <p className="text-sm text-gray-500">Supported formats: {acceptedFormats.join(", ")}</p>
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
              {uploadError && (
                <div className="mt-2 text-sm text-red-600">
                  {uploadError}
                </div>
              )}
            </div>
          ) : (
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-[#35b083]" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{data.file.name}</p>
                    <p className="text-xs text-gray-500">{(data.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    {data.uploadedFileId && (
                      <p className="text-xs text-green-600">Uploaded successfully</p>
                    )}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={removeFile} className="h-8 w-8 p-0">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Column Mapping for Tabular Files */}
        {needsColumnMapping && data.headers.length > 0 && (
          <div className="space-y-4 border-t pt-6">
            <div className="flex items-center gap-2">
              <ChevronDown className="w-4 h-4 text-gray-500" />
              <h4 className="text-sm font-medium text-gray-900">Column Mapping</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Source Column *</Label>
                <Select value={data.sourceColumn} onValueChange={(value) => onChange({ ...data, sourceColumn: value })}>
                  <SelectTrigger className="h-10 rounded-lg border-gray-300 focus:border-[#35b083] focus:ring-[#35b083]">
                    <SelectValue placeholder="Select source column" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.headers.map((header) => (
                      <SelectItem 
                        key={header} 
                        value={header}
                        disabled={header === data.targetColumn}
                      >
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Target Column *</Label>
                <Select value={data.targetColumn} onValueChange={(value) => onChange({ ...data, targetColumn: value })}>
                  <SelectTrigger className="h-10 rounded-lg border-gray-300 focus:border-[#35b083] focus:ring-[#35b083]">
                    <SelectValue placeholder="Select target column" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.headers.map((header) => (
                      <SelectItem 
                        key={header} 
                        value={header}
                        disabled={header === data.sourceColumn}
                      >
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

          </div>
        )}

        {/* Dynamic Job Name Field */}
        <div 
          className={`transition-all duration-500 ease-in-out ${
            showJobTitle 
              ? 'opacity-100 max-h-32 translate-y-0' 
              : 'opacity-0 max-h-0 translate-y-2 overflow-hidden'
          }`}
        >
          <div className="space-y-2">
            <Label htmlFor="jobName" className="text-sm font-medium text-gray-700">
              Job Name *
            </Label>
            <Input
              id="jobName"
              value={data.jobName}
              onChange={(e) => onChange({ ...data, jobName: e.target.value })}
              placeholder="Enter a descriptive name for your job"
              className="h-10 rounded-lg border-gray-300 focus:border-[#35b083] focus:ring-[#35b083]"
            />
          </div>
        </div>

        {/* XLIFF Options */}
        {isXliffFile && (
          <div className="space-y-4 border-t pt-6">
            <div className="flex items-center gap-2">
              <ChevronDown className="w-4 h-4 text-gray-500" />
              <h4 className="text-sm font-medium text-gray-900">XLIFF Options</h4>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="excludeLocked"
                checked={data.excludeLocked}
                onCheckedChange={(checked) => onChange({ ...data, excludeLocked: checked as boolean })}
                className="rounded border-gray-300 text-[#35b083] focus:ring-[#35b083]"
              />
              <Label htmlFor="excludeLocked" className="text-sm text-gray-700">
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
  );
}
