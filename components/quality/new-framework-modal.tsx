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
import type { Props } from "@/types/new-framework-modal";
import type { Framework } from "@/interfaces/quality";
import { toast } from "sonner";
import {
  createClientQualityFramework,
  getQualityMeta,
} from "@/services/qualityService";
import { updateClientQualityFramework } from "@/services/qualityService";

export default function NewFrameworkModal({
  isOpen,
  onClose,
  frameworks,
  onSave,
  initial,
  clientId,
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

  // model/normalization/thresholds (store keys from backend meta)
  const [modelKey, setModelKey] = useState<string>("");
  const [normalizationKey, setNormalizationKey] = useState<string>("");
  const [scoringModels, setScoringModels] = useState<any[]>([]);
  const [normalizationTypes, setNormalizationTypes] = useState<any[]>([]);
  const [maxEPT, setMaxEPT] = useState<number | "">(7);
  const [minPass, setMinPass] = useState<number | "">(95);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setName(initial.name || "");
      setSummary(initial.summary || "");
      setStatus(initial.status || "Active");
      setSetDefault(Boolean(initial.isDefault));
      setModelKey(
        (initial as any).scoring_model ?? (initial as any).model ?? ""
      );
      setNormalizationKey(
        (initial as any).normalization_type ??
          (initial as any).normalization ??
          ""
      );
      setMaxEPT(initial.thresholds?.maxEPT ?? "");
      setMinPass(initial.thresholds?.minPass ?? "");
    } else {
      // reset to defaults when no initial
      setName("");
      setSummary("");
      setStatus("Active");
      setSetDefault(false);
      setModelKey("");
      setNormalizationKey("");
      setMaxEPT(7);
      setMinPass(95);
    }
  }, [initial]);

  useEffect(() => {
    let mounted = true;
    getQualityMeta()
      .then((m) => {
        if (!mounted) return;
        setScoringModels(m.scoring_models || []);
        setNormalizationTypes(m.normalization_types || []);
        if (!initial) {
          setModelKey(m.scoring_models?.[0]?.key ?? "");
          setNormalizationKey(m.normalization_types?.[0]?.key ?? "");
        }
      })
      .catch((e) => {
        console.warn("Failed to load quality meta", e);
      });
    return () => {
      mounted = false;
    };
  }, [initial]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!name) {
      const tid = toast.error(
        () => (
          <div className="relative">
            <div>Name is required</div>
            <button
              aria-label="Dismiss"
              onClick={() => toast.dismiss(tid)}
              className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-md bg-black text-white text-sm"
            >
              ✕
            </button>
          </div>
        ),
        { duration: 0 }
      );
      return;
    }
    try {
      setIsSaving(true);
      // If editing, call update API and persist changes
      if (initial) {
        if (!initial.id) {
          throw new Error("Initial framework is missing id");
        }

        const payload = {
          name,
          description: summary,
          severity_weights: {
            neutral: Number(neutral) || 0,
            minor: Number(minor) || 0,
            major: Number(major) || 0,
            critical: Number(critical) || 0,
          },
          scoring_model: modelKey,
          normalization_factor: normalizationKey === "per_1000_words" ? 1000 : undefined,
          pass_threshold: Number(minPass) || undefined,
          max_ept: Number(maxEPT) || undefined,
          is_default: Boolean(setDefault),
          is_active: status !== "Inactive",
        } as any;

        const updated = await updateClientQualityFramework((initial as any).id, payload);

        // map server response into UI-friendly Framework (updateClientQualityFramework already enriches)
        onSave?.(updated);
        toast.success("Framework updated", { duration: 3000 });
        onClose();
        return;
      }

      // Creating new framework: require clientId
      if (!clientId) {
        const tid = toast.error(
          () => (
            <div className="relative">
              <div>Missing client id for creating framework</div>
              <button
                aria-label="Dismiss"
                onClick={() => toast.dismiss(tid)}
                className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-md bg-black text-white text-sm"
              >
                ✕
              </button>
            </div>
          ),
          { duration: 0 }
        );
        return;
      }

      const payload = {
        name,
        severity_weights: {
          neutral: Number(neutral) || 0,
          minor: Number(minor) || 0,
          major: Number(major) || 0,
          critical: Number(critical) || 0,
        },
        scoring_model: modelKey,
        // derive normalization_factor from selected normalization key
        normalization_factor:
          normalizationKey === "per_1000_words" ? 1000 : undefined,
        pass_threshold: Number(minPass) || undefined,
        max_ept: Number(maxEPT) || undefined,
        is_default: Boolean(setDefault),
      };

      const created = await createClientQualityFramework(clientId, payload);

      // Normalize/enrich server response into the UI `Framework` shape so
      // existing components can rely on `thresholds`, `model`, `normalization`,
      // and `summary` fields.
      const modelLabel =
        scoringModels.find((s) => s.key === (created as any).scoring_model)
          ?.label ?? (created as any).scoring_model;
      const normLabel =
        normalizationTypes.find(
          (n) => n.key === (created as any).normalization_type
        )?.label ?? (created as any).normalization_type;

      const enriched: Framework = {
        ...(created as any),
        // UI expects `summary` instead of `description`
        summary: (created as any).description ?? (created as any).summary ?? "",
        // human-friendly labels for display
        model: modelLabel,
        normalization: normLabel,
        // map thresholds for UI (minPass / maxEPT)
        thresholds: {
          minPass:
            (created as any).pass_threshold ??
            (created as any).thresholds?.minPass ??
            0,
          maxEPT:
            (created as any).max_ept ??
            (created as any).thresholds?.maxEPT ??
            0,
        },
        // map status
        status: (created as any).is_active === false ? "Inactive" : "Active",
        // ensure severity_weights exist under same name
        severity_weights: (created as any).severity_weights ??
          (created as any).weights ?? {
            neutral: 0,
            minor: 0,
            major: 0,
            critical: 0,
          },
        isDefault: Boolean((created as any).is_default),
      } as Framework;

      onSave?.(enriched);
      toast.success("Framework created", { duration: 3000 });
      onClose();
    } catch (e: any) {
      console.error("Failed to save framework", e);
      const tid = toast.error(
        () => (
          <div className="relative">
            <div>{e?.message || "Failed to save framework"}</div>
            <button
              aria-label="Dismiss"
              onClick={() => toast.dismiss(tid)}
              className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-md bg-black text-white text-sm"
            >
              ✕
            </button>
          </div>
        ),
        { duration: 0 }
      );
    } finally {
      setIsSaving(false);
    }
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
                      <Select
                        value={modelKey}
                        onValueChange={(v) => setModelKey(v)}
                      >
                        <SelectTrigger className="mt-1 w-full h-11 rounded-xl">
                          <SelectValue placeholder="Model" />
                        </SelectTrigger>
                        <SelectContent>
                          {scoringModels.length > 0 ? (
                            scoringModels.map((s) => (
                              <SelectItem key={s.key} value={s.key}>
                                {s.label}
                              </SelectItem>
                            ))
                          ) : (
                            <>
                              <SelectItem value="model_a">
                                Model A — EPT Pass/Fail + Lin
                              </SelectItem>
                              <SelectItem value="model_b">
                                Model B — Score Only
                              </SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm text-gray-600">
                        Normalization
                      </label>
                      <Select
                        value={normalizationKey}
                        onValueChange={(v) => setNormalizationKey(v)}
                      >
                        <SelectTrigger className="mt-1 w-full h-11 rounded-xl">
                          <SelectValue placeholder="Normalization" />
                        </SelectTrigger>
                        <SelectContent>
                          {normalizationTypes.length > 0 ? (
                            normalizationTypes.map((n) => (
                              <SelectItem key={n.key} value={n.key}>
                                {n.label}
                              </SelectItem>
                            ))
                          ) : (
                            <>
                              <SelectItem value="per_1000_words">
                                per 1,000 words
                              </SelectItem>
                              <SelectItem value="per_100_segments">
                                per 100 segments
                              </SelectItem>
                            </>
                          )}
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
            disabled={isSaving}
            className="bg-[#00ab7d] hover:bg-[#009a6d] text-white rounded-lg"
          >
            {isSaving ? "Saving..." : "Save Framework"}
          </Button>
        </footer>
      </div>
    </div>
  );
}
