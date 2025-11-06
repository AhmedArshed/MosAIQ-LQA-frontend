"use client";

import React from "react";
import QualityFrameworkRow from "@/components/quality/quality-framework-row";
import type { Framework } from "@/interfaces/quality";

export default function QualityFrameworksTable({
  frameworks,
  className,
  onSetDefault,
  onDuplicate,
  onDisable,
  onEdit,
  onDelete,
}: {
  frameworks: Framework[];
  className?: string;
  onSetDefault?: (id: number) => void;
  onDuplicate?: (id: number) => void;
  onDisable?: (id: number) => void;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
}) {
  return (
    <div className={className}>
      {/* Column headers (align to md+ grid used by rows) */}
      <div className="hidden md:grid grid-cols-12 gap-4 pt-3 pb-3 border-b border-gray-200 text-sm text-gray-500 items-start">
        <div className="col-span-3 md:pr-4 col-divider col-box p-3">Name</div>
        <div className="col-span-2 md:pr-4 col-divider col-box p-3">Model</div>
        <div className="col-span-2 md:pr-4 col-divider col-box p-3">
          Normalization
        </div>
        <div className="col-span-2 md:pr-4 col-divider col-box p-3">
          Threshold(s)
        </div>
        <div className="col-span-1 text-center md:pr-4 col-divider col-box p-3">
          Status
        </div>
        <div className="col-span-2 text-right col-box p-3">Actions</div>
      </div>

      <div className="mt-4 space-y-3">
        {frameworks.map((f, idx) => (
          <QualityFrameworkRow
            key={f.id}
            f={f as any}
            idx={idx}
            onSetDefault={() => onSetDefault?.(f.id)}
            onDuplicate={() => onDuplicate?.(f.id)}
            onDisable={() => onDisable?.(f.id)}
            onEdit={() => onEdit?.(f.id)}
            onDelete={() => onDelete?.(f.id)}
          />
        ))}
      </div>
    </div>
  );
}
