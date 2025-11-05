"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function QualityPreviewCalculator({
  weights,
  thresholds,
  initial = { minor: 10, major: 3, critical: 1, words: 2500, segments: 100 },
}: {
  weights?: {
    neutral?: number;
    minor?: number;
    major?: number;
    critical?: number;
  };
  thresholds?: { maxEPT?: number; minPass?: number };
  initial?: {
    minor?: number;
    major?: number;
    critical?: number;
    words?: number;
    segments?: number;
  };
}) {
  const [minorCount, setMinorCount] = useState<number>(initial.minor ?? 10);
  const [majorCount, setMajorCount] = useState<number>(initial.major ?? 3);
  const [criticalCount, setCriticalCount] = useState<number>(
    initial.critical ?? 1
  );
  const [wordsCount, setWordsCount] = useState<number>(initial.words ?? 2500);
  const [segmentsCount, setSegmentsCount] = useState<number>(
    initial.segments ?? 100
  );

  const wMinor = weights?.minor ?? 5;
  const wMajor = weights?.major ?? 8;
  const wCritical = weights?.critical ?? 6;

  const normalizationN = useMemo(() => {
    return wordsCount > 0 ? Number((wordsCount / 1000).toFixed(2)) : 0;
  }, [wordsCount]);

  const wep = useMemo(() => {
    return (
      minorCount * wMinor + majorCount * wMajor + criticalCount * wCritical
    );
  }, [minorCount, majorCount, criticalCount, wMinor, wMajor, wCritical]);

  const ept = useMemo(() => {
    return normalizationN > 0 ? Number((wep / normalizationN).toFixed(2)) : 0;
  }, [wep, normalizationN]);

  const scorePercent = useMemo(() => {
    const P = Number(String(thresholds?.minPass || 0));
    const T = Number(thresholds?.maxEPT || 1);
    if (!T || T === 0) return 0;
    const val = 100 - ((100 - P) / T) * ept;
    return Number(val.toFixed(2));
  }, [thresholds, ept]);

  const passFail = useMemo(() => {
    const P = Number(String(thresholds?.minPass || 0));
    return scorePercent >= P ? "PASS" : "FAIL";
  }, [thresholds, scorePercent]);

  return (
    <aside className="space-y-4 w-full mt-0">
      <Card className="rounded-xl p-4 border border-gray-200">
        <h3 className="text-base font-semibold text-gray-900 mb-2">
          Preview Calculator
        </h3>
        <p className="text-xs text-gray-600 mb-3">
          Adjust counts to preview the framework's scoring behavior.
        </p>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-600">Minor</label>
              <Input
                value={minorCount}
                onChange={(e: any) =>
                  setMinorCount(Number(e.target.value || 0))
                }
                className="mt-1 text-sm rounded-xl h-12 px-3 border border-gray-200 placeholder:text-gray-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600">Major</label>
              <Input
                value={majorCount}
                onChange={(e: any) =>
                  setMajorCount(Number(e.target.value || 0))
                }
                className="mt-1 text-sm rounded-xl h-12 px-3 border border-gray-200 placeholder:text-gray-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600">Critical</label>
              <Input
                value={criticalCount}
                onChange={(e: any) =>
                  setCriticalCount(Number(e.target.value || 0))
                }
                className="mt-1 text-sm rounded-xl h-12 px-3 border border-gray-200 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600">Words</label>
              <Input
                value={wordsCount}
                onChange={(e: any) =>
                  setWordsCount(Number(e.target.value || 0))
                }
                className="mt-1 text-sm rounded-xl h-12 px-3 border border-gray-200 placeholder:text-gray-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600">Segments</label>
              <Input
                value={segmentsCount}
                onChange={(e: any) =>
                  setSegmentsCount(Number(e.target.value || 0))
                }
                className="mt-1 text-sm rounded-xl h-12 px-3 border border-gray-200 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2">
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">WEP</div>
              <div className="text-xl md:text-2xl font-semibold text-gray-900">
                {wep.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">Normalization</div>
              <div className="text-xl md:text-2xl font-semibold text-gray-900">
                {normalizationN.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">EPT</div>
              <div className="text-xl md:text-2xl font-semibold text-gray-900">
                {ept.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">Score %</div>
              <div className="text-xl md:text-2xl font-semibold text-gray-900">
                {scorePercent.toFixed(2)}
              </div>
            </div>
          </div>

          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs">
              {passFail}
            </span>
          </div>
        </div>
      </Card>
    </aside>
  );
}
