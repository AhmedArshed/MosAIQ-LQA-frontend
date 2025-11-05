"use client";

import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import QualityPreviewCalculator from "@/components/quality/quality-preview-calculator";
import type { Framework } from "@/interfaces/quality";
import { toast } from "sonner";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  frameworks: Framework[];
  onSave?: (fw: Framework) => void;
  initial?: Framework | null;
};

export default function NewFrameworkModal({
  isOpen,
  onClose,
  frameworks,
  onSave,
  initial,
}: Props) {
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState("Active");
  const [setDefault, setSetDefault] = useState(false);

  // severity weights
  const [neutral, setNeutral] = useState<number>(0);
  const [minor, setMinor] = useState<number>(1);
  const [major, setMajor] = useState<number>(5);
  const [critical, setCritical] = useState<number>(25);

  // model/normalization/thresholds
  const [model, setModel] = useState<string>("Model A — EPT Pass/Fail + Lin");
  const [normalization, setNormalization] = useState<string>("per 1,000 words");
  const [maxEPT, setMaxEPT] = useState<number | "">(7);
  const [minPass, setMinPass] = useState<number | "">(95);

  useEffect(() => {
    if (initial) {
      setName(initial.name || "");
      setSummary(initial.summary || "");
      setStatus(initial.status || "Active");
      setSetDefault(Boolean(initial.isDefault));
      setModel(initial.model || "Model A — EPT Pass/Fail + Lin");
      setNormalization(initial.normalization || "per 1,000 words");
      setMaxEPT(initial.thresholds?.maxEPT ?? "");
      setMinPass(initial.thresholds?.minPass ?? "");
    } else {
      // reset to defaults when no initial
      setName("");
      setSummary("");
      setStatus("Active");
      setSetDefault(false);
      setModel("Model A — EPT Pass/Fail + Lin");
      setNormalization("per 1,000 words");
      setMaxEPT(7);
      setMinPass(95);
    }
  }, [initial]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!name) {
      toast.error("Name is required", { duration: 3000 });
      return;
    }

    const newFramework: Framework = {
      id: initial?.id ?? Date.now(),
      name,
      summary,
      model,
      normalization,
      thresholds: {
        maxEPT: Number(maxEPT) || 0,
        minPass: Number(minPass) || 0,
      },
      status,
      isDefault: setDefault,
    };

    onSave?.(newFramework);
    toast.success(initial ? "Framework updated" : "Framework created", {
      duration: 3000,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-lg shadow w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between p-6 border-b">
          <div className="leading-tight">
            <div className="text-xs text-gray-500">
              {initial ? "Edit" : "Create"}
            </div>
            <h2 className="mt-1 text-base font-extrabold text-gray-900">
              {initial ? "Edit Quality Framework" : "New Quality Framework"}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-700 hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-auto p-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 space-y-4">
                <Card className="p-4 rounded-xl border border-gray-200">
                  <h3 className="text-base font-semibold mb-4">Basics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-12 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-8">
                          <label className="block text-xs text-gray-600">
                            Name
                          </label>
                          <Input
                            placeholder="e.g., Shopify 2025"
                            value={name}
                            onChange={(e: any) => setName(e.target.value)}
                            className="mt-1 text-sm rounded-xl border-gray-200 h-12 px-3 placeholder:text-gray-400 w-full"
                          />
                        </div>

                        <div className="md:col-span-4">
                          <label className="block text-xs text-gray-600">
                            Status
                          </label>
                          <Select
                            value={status}
                            onValueChange={(v) => setStatus(v)}
                          >
                            <SelectTrigger className="mt-1 text-sm w-full h-11 rounded-xl">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Active">Active</SelectItem>
                              <SelectItem value="Inactive">Inactive</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600">
                          Description
                        </label>
                        <textarea
                          placeholder="Short description"
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                          className="mt-1 text-sm w-full border border-gray-200 rounded-xl p-3 h-28 resize-none placeholder:text-gray-400"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={setDefault}
                          onCheckedChange={(v) => setSetDefault(Boolean(v))}
                        />
                        <label className="text-xs text-gray-700">
                          Set as Default for this client
                        </label>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-4 rounded-xl border border-gray-200">
                  <h3 className="text-base font-semibold mb-3">
                    Severities &amp; Weights
                  </h3>
                  <div className="grid grid-cols-4 gap-3">
                    <div>
                      <label className="text-xs text-gray-600">Neutral</label>
                      <Input
                        value={neutral}
                        onChange={(e: any) =>
                          setNeutral(Number(e.target.value || 0))
                        }
                        className="mt-1 text-sm rounded-xl h-12 px-3 border-gray-200 placeholder:text-gray-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Minor</label>
                      <Input
                        value={minor}
                        onChange={(e: any) =>
                          setMinor(Number(e.target.value || 0))
                        }
                        className="mt-1 text-sm rounded-xl h-12 px-3 border-gray-200 placeholder:text-gray-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Major</label>
                      <Input
                        value={major}
                        onChange={(e: any) =>
                          setMajor(Number(e.target.value || 0))
                        }
                        className="mt-1 text-sm rounded-xl h-12 px-3 border-gray-200 placeholder:text-gray-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Critical</label>
                      <Input
                        value={critical}
                        onChange={(e: any) =>
                          setCritical(Number(e.target.value || 0))
                        }
                        className="mt-1 text-sm rounded-xl h-12 px-3 border-gray-200 placeholder:text-gray-400"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Weights are point penalties applied per error.
                  </p>
                </Card>

                <Card className="p-4 rounded-xl border border-gray-200">
                  <h3 className="text-lg font-semibold mb-3">Scoring Model</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-gray-600">Model</label>
                      <Select value={model} onValueChange={(v) => setModel(v)}>
                        <SelectTrigger className="mt-1 w-full h-11 rounded-xl">
                          <SelectValue placeholder="Model" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Model A — EPT Pass/Fail + Lin">
                            Model A — EPT Pass/Fail + Lin
                          </SelectItem>
                          <SelectItem value="Model B — Score Only">
                            Model B — Score Only
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm text-gray-600">
                        Normalization
                      </label>
                      <Select
                        value={normalization}
                        onValueChange={(v) => setNormalization(v)}
                      >
                        <SelectTrigger className="mt-1 w-full h-11 rounded-xl">
                          <SelectValue placeholder="Normalization" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="per 1,000 words">
                            per 1,000 words
                          </SelectItem>
                          <SelectItem value="per 100 segments">
                            per 100 segments
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm text-gray-600">
                        Max EPT (T)
                      </label>
                      <Input
                        value={maxEPT}
                        onChange={(e: any) =>
                          setMaxEPT(
                            e.target.value === "" ? "" : Number(e.target.value)
                          )
                        }
                        className="mt-1 rounded-xl h-12 px-3 border-gray-200 placeholder:text-gray-400"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-gray-600">
                        Min Pass Score% (P)
                      </label>
                      <Input
                        value={minPass}
                        onChange={(e: any) =>
                          setMinPass(
                            e.target.value === "" ? "" : Number(e.target.value)
                          )
                        }
                        className="mt-1 rounded-xl h-12 px-3 border-gray-200 placeholder:text-gray-400"
                      />
                    </div>
                  </div>
                </Card>
              </div>

              <aside className="lg:col-span-5">
                <div className="sticky top-0">
                  <QualityPreviewCalculator
                    weights={{ neutral, minor, major, critical }}
                    thresholds={{
                      maxEPT: Number(maxEPT) || 0,
                      minPass: Number(minPass) || 0,
                    }}
                    initial={{
                      minor: 10,
                      major: 3,
                      critical: 1,
                      words: 2500,
                      segments: 100,
                    }}
                  />
                </div>
              </aside>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 p-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            size="sm"
            className="bg-[#00ab7d] hover:bg-[#009a6d] text-white rounded-lg"
          >
            Save
          </Button>
        </footer>
      </div>
    </div>
  );
}
