"use client";

import React, { useState, useRef } from "react";
import type { Resource } from "@/types/resources";
import { termBasesMock, styleGuidesMock } from "@/data/resources";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Plus } from "lucide-react";
import { ConfirmationModal } from "@/components/clients/confirmation-modal";
import { toast } from "sonner";
import { useEffect } from "react";
import { getClientTermBases } from "@/services/termBaseService";

export default function ResourcesTab({ clientId }: { clientId: string }) {
  const [active, setActive] = useState<"term-bases" | "style-guides">(
    "term-bases"
  );

  // maintain separate lists per subtab so uploads/deletes affect the active set only
  // Use copies of the mock arrays so we don't mutate the shared fixtures directly.
  const [termBases, setTermBases] = useState<Resource[]>(() => [
    ...termBasesMock,
  ]);

  const [styleGuides, setStyleGuides] = useState<Resource[]>(() => [
    ...styleGuidesMock,
  ]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Resource | null>(null);
  const [loadingTermBases, setLoadingTermBases] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleUploadClick = () => {
    fileRef.current?.click();
  };

  useEffect(() => {
    // fetch live term bases when user views Term Bases tab
    const load = async () => {
      if (active !== "term-bases") return;
      try {
        setLoadingTermBases(true);
        const list = await getClientTermBases(Number(clientId));
        if (Array.isArray(list)) {
          setTermBases(list);
        }
      } catch (e: any) {
        console.error("Failed to load term bases", e);
        toast.error(e?.message || "Failed to fetch term bases");
      } finally {
        setLoadingTermBases(false);
      }
    };

    load();
  }, [active, clientId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    // simulate upload and add to the active list
    const next: Resource = {
      id: Date.now(),
      name: f.name,
      uploadedBy: "You",
      uploadDate: new Date().toISOString().slice(0, 10),
      status: "Active",
      languages: [],
    };

    if (active === "term-bases") {
      setTermBases((prev) => [next, ...prev]);
      toast.success("Term base uploaded (mock)");
    } else {
      setStyleGuides((prev) => [next, ...prev]);
      toast.success("Style guide uploaded (mock)");
    }

    // reset input
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleEdit = (r: Resource) => {
    toast("Edit action - implement modal or navigation", { icon: "✏️" });
  };

  const requestDelete = (r: Resource) => {
    setPendingDelete(r);
    setConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (active === "term-bases") {
      setTermBases((prev) => prev.filter((p) => p.id !== pendingDelete.id));
    } else {
      setStyleGuides((prev) => prev.filter((p) => p.id !== pendingDelete.id));
    }
    toast.success("Deleted");
    setPendingDelete(null);
    setConfirmOpen(false);
  };

  return (
    <div>
      {/* subtabs */}
      <div className="flex items-center justify-between">
        {/* Pill toggle that visually matches the design: rounded container with active white pill */}
        <div
          role="tablist"
          aria-label="Resource types"
          className="inline-flex items-center rounded-full bg-gray-100 p-1"
        >
          <button
            role="tab"
            aria-pressed={active === "term-bases"}
            onClick={() => setActive("term-bases")}
            className={`px-4 py-1 rounded-full text-sm font-medium transition-all duration-150 ${
              active === "term-bases"
                ? "bg-white shadow text-gray-900"
                : "text-gray-600"
            }`}
          >
            Term Bases
          </button>

          <button
            role="tab"
            aria-pressed={active === "style-guides"}
            onClick={() => setActive("style-guides")}
            className={`px-4 py-1 rounded-full text-sm font-medium transition-all duration-150 ${
              active === "style-guides"
                ? "bg-white shadow text-gray-900"
                : "text-gray-600"
            }`}
          >
            Style Guides
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          />
          <Button
            onClick={handleUploadClick}
            className={`h-9 flex items-center gap-2 ${"bg-black text-white hover:bg-black/90"}`}
          >
            <Plus className="w-4 h-4 text-white" />
            {active === "term-bases"
              ? "Upload Term Base"
              : "Upload Style Guide"}
          </Button>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          {active === "term-bases" ? "Term Bases" : "Style Guides"}
        </h3>

        <div className="bg-white border border-gray-200 rounded-[14px] overflow-hidden shadow-sm">
          {((active === "term-bases" ? termBases : styleGuides) || [])
            .length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              No resources found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="text-sm text-gray-500 border-b">
                    <th className="p-4">Name</th>
                    <th className="p-4">Uploaded By</th>
                    <th className="p-4">Upload Date</th>
                    <th className="p-4">Languages</th>
                    <th className="p-4 hidden">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(active === "term-bases" ? termBases : styleGuides).map(
                    (r) => (
                      <tr key={r.id} className="hover:bg-gray-50">
                        <td className="p-4 text-sm text-gray-800">{r.name}</td>
                        <td className="p-4 text-sm text-gray-600">
                          {r.uploadedBy}
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {r.uploadDate}
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {r.languages && r.languages.length > 0 ? (
                            active === "term-bases" &&
                            r.languages.length >= 2 ? (
                              <div className="flex items-center gap-2">
                                <Badge className="bg-slate-100 text-slate-800 hover:bg-slate-200 hover:text-slate-900 transition-colors">
                                  {r.languages[0]}
                                </Badge>
                                <span className="text-slate-400">→</span>
                                <Badge className="bg-white border border-sky-100 text-sky-700 hover:bg-sky-50 transition-colors">
                                  {r.languages[1]}
                                </Badge>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                {r.languages.map((l) => (
                                  <Badge
                                    key={l}
                                    className="bg-slate-100 text-slate-800 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                                  >
                                    {l}
                                  </Badge>
                                ))}
                              </div>
                            )
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="p-4 hidden">
                          {r.status === "Active" ? (
                            <Badge className="bg-green-50 text-green-600">
                              Active
                            </Badge>
                          ) : r.status === "Archived" ? (
                            <Badge className="bg-gray-100 text-gray-600">
                              Archived
                            </Badge>
                          ) : (
                            <Badge className="bg-yellow-50 text-yellow-700">
                              {r.status}
                            </Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(r)}
                              className="text-gray-600 hover:text-gray-900 p-1 rounded"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => requestDelete(r)}
                              className="text-red-500 hover:text-red-700 p-1 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Delete Resource"
        message={`Are you sure you want to delete "${
          pendingDelete?.name || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
