"use client";

import React from "react";
import QualityFrameworkRow from "@/components/quality/quality-framework-row";

interface Thresholds {
  minPass?: number;
  maxEPT?: number;
}

export interface Framework {
  id: number;
  name: string;
  summary?: string;
  model?: string;
  normalization?: string;
  thresholds: Thresholds;
  status?: string;
}

export default function QualityFrameworksTable({
  frameworks,
  className,
}: {
  frameworks: Framework[];
  className?: string;
}) {
  return (
    <div className={className}>
      {/* Column headers (align to md+ grid used by rows) */}
      <div className="hidden md:grid grid-cols-12 gap-4 pt-3 pb-3 border-b border-gray-200 text-sm text-gray-500 items-start">
        <div className="col-span-3 md:pr-4 col-divider col-box p-3">Name</div>
        <div className="col-span-2 md:pr-4 col-divider col-box p-3">Model</div>
        <div className="col-span-2 md:pr-4 col-divider col-box p-3">Normalization</div>
        <div className="col-span-2 md:pr-4 col-divider col-box p-3">Threshold(s)</div>
        <div className="col-span-1 text-center md:pr-4 col-divider col-box p-3">Status</div>
        <div className="col-span-2 text-right col-box p-3">Actions</div>
      </div>

      {frameworks.map((f, idx) => (
        <QualityFrameworkRow key={f.id} f={f as any} idx={idx} />
      ))}
    </div>
  );
}
