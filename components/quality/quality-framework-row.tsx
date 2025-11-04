"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import type { Framework } from "@/interfaces/quality";

export default function QualityFrameworkRow({
  f,
  idx,
}: {
  f: Framework;
  idx: number;
}) {
  return (
    <div className="bg-gray-50 rounded-[14px] p-2 border border-gray-100 shadow-sm overflow-hidden ">
      <div className="grid grid-cols-12 gap-4 items-start md:items-start">
        {/* Name + summary */}
        <div className="col-span-12 md:col-span-3 flex items-start gap-4 min-w-0 md:pr-4 col-divider col-box p-3 h-full">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2">
              <h3 className="text-base md:text-lg font-bold text-gray-900 break-words leading-tight">
                {f.name}
              </h3>
              {idx === 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-indigo-100 text-indigo-600 text-[10px] md:text-xs">
                  <Star className="w-2.5 h-2.5 text-indigo-600" />
                  Default
                </span>
              )}
            </div>
            {f.summary ? (
              <p className="text-xs text-gray-600 mt-1 break-words">
                {f.summary}
              </p>
            ) : null}
          </div>
        </div>

        {/* Model */}
        <div className="col-span-12 md:col-span-2 flex items-center justify-start md:justify-center md:pr-4 col-divider col-box p-3 h-full">
          <div className="relative z-0 md:mr-3 flex-none w-[72px] md:w-full md:max-w-[220px] flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 text-center px-2 py-1 md:px-3 md:py-1.5 text-[10px] md:text-xs leading-tight whitespace-pre-line break-words overflow-hidden">
            {f.model}
          </div>
        </div>

        {/* Normalization */}
        <div className="col-span-12 md:col-span-2 flex items-center justify-start md:justify-center md:pr-4 col-divider col-box p-3 h-full">
          <div className="relative z-0 flex-none w-[96px] md:w-full md:max-w-[160px] flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 text-center px-2 py-1 md:px-3 md:py-1.5 text-[11px] md:text-xs leading-tight whitespace-normal break-words overflow-hidden">
            {f.normalization}
          </div>
        </div>

        {/* Thresholds */}
        <div className="col-span-12 md:col-span-2 flex flex-col items-start text-center md:text-left md:pr-4 col-divider col-box p-3 h-full">
          <div className="mt-1 text-sm font-semibold text-gray-900">
            {f.thresholds.minPass ? (
              <div>
                <div className="text-xs">Min Pass:</div>
                <div className="text-lg font-bold">{f.thresholds.minPass}%</div>
                {f.thresholds.maxEPT ? (
                  <div className="text-xs text-gray-600 mt-0.5">
                    Max EPT: {f.thresholds.maxEPT}
                  </div>
                ) : null}
              </div>
            ) : (
              <div>
                <div className="text-xs">Max EPT:</div>
                <div className="text-lg font-bold">{f.thresholds.maxEPT}</div>
              </div>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="col-span-12 md:col-span-1 flex items-center justify-center md:pr-4 col-divider col-box p-3 h-full">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 text-xs whitespace-nowrap">
            {f.status}
          </span>
        </div>

        {/* Actions */}
        <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-3">
          <div className="flex gap-2 flex-wrap justify-end">
            <Button className="h-8 text-xs bg-[#00ab7d] hover:bg-[#00ab7d]/90 text-white whitespace-nowrap max-w-full">
              Set Default
            </Button>
            <Button
              variant="outline"
              className="h-8 text-xs whitespace-nowrap max-w-full"
            >
              Edit
            </Button>
            <Button
              variant="outline"
              className="h-8 text-xs whitespace-nowrap max-w-full"
            >
              Duplicate
            </Button>
            <Button
              variant="outline"
              className="h-8 text-xs whitespace-nowrap max-w-full"
            >
              Disable
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
