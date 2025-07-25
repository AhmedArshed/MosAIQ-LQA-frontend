"use client"


import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLanguages } from "@/services/langService";


interface Language {
  id: string | number;
  name: string;
}

interface JobDetailsStepProps {
  data: {
    jobName: string;
    sourceLanguage: string | number;
    targetLanguage: string | number;
  };
  onChange: (data: any) => void;
}

export function JobDetailsStep({ data, onChange }: JobDetailsStepProps) {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getLanguages()
      .then((res) => {
        setLanguages(res.data || []);
        setError(null);
      })
      .catch(() => {
        setError("Failed to load languages");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Job Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label htmlFor="jobName" className="text-sm font-medium">
            Job Name *
          </Label>
          <Input
            id="jobName"
            value={data.jobName}
            onChange={(e) => onChange({ ...data, jobName: e.target.value })}
            placeholder="Enter job name"
            className="mt-1 h-8 rounded-md"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="sourceLanguage" className="text-sm font-medium">
              Source Language *
            </Label>
            <Select
              value={String(data.sourceLanguage)}
              onValueChange={(value) => onChange({ ...data, sourceLanguage: value })}
              disabled={loading || !!error}
            >
              <SelectTrigger className="mt-1 h-8 rounded-md">
                <SelectValue placeholder={loading ? "Loading..." : error ? error : "Select source language"} />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.id} value={String(lang.id)}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="targetLanguage" className="text-sm font-medium">
              Target Language *
            </Label>
            <Select
              value={String(data.targetLanguage)}
              onValueChange={(value) => onChange({ ...data, targetLanguage: value })}
              disabled={loading || !!error}
            >
              <SelectTrigger className="mt-1 h-8 rounded-md">
                <SelectValue placeholder={loading ? "Loading..." : error ? error : "Select target language"} />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.id} value={String(lang.id)}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
