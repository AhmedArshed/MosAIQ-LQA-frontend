"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Resource } from "@/types/resources";
import dynamic from "next/dynamic";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import "easymde/dist/easymde.min.css";
import { getStyleGuideText } from "@/services/styleGuideService";
import { getLanguages, Language } from "@/services/langService";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";

// Dynamically import SimpleMDE to avoid SSR issues
const SimpleMDE = dynamic(() => import("react-simplemde-editor"), {
  ssr: false,
});

// Custom styles for markdown preview
const editorStyles = `
  .editor-preview h1, .editor-preview-side h1 {
    font-size: 2em;
    font-weight: bold;
    margin-top: 0.67em;
    margin-bottom: 0.67em;
    border-bottom: 1px solid #eaecef;
    padding-bottom: 0.3em;
  }
  .editor-preview h2, .editor-preview-side h2 {
    font-size: 1.5em;
    font-weight: bold;
    margin-top: 0.83em;
    margin-bottom: 0.83em;
    border-bottom: 1px solid #eaecef;
    padding-bottom: 0.3em;
  }
  .editor-preview h3, .editor-preview-side h3 {
    font-size: 1.17em;
    font-weight: bold;
    margin-top: 1em;
    margin-bottom: 1em;
  }
  .editor-preview h4, .editor-preview-side h4 {
    font-size: 1em;
    font-weight: bold;
    margin-top: 1.33em;
    margin-bottom: 1.33em;
  }
  .editor-preview p, .editor-preview-side p {
    margin-top: 0;
    margin-bottom: 16px;
  }
  .editor-preview ul, .editor-preview-side ul,
  .editor-preview ol, .editor-preview-side ol {
    padding-left: 2em;
    margin-top: 0;
    margin-bottom: 16px;
  }
  .editor-preview li, .editor-preview-side li {
    margin-bottom: 0.25em;
  }
  .editor-preview strong, .editor-preview-side strong {
    font-weight: 600;
  }
  .editor-preview code, .editor-preview-side code {
    background-color: rgba(175, 184, 193, 0.2);
    padding: 0.2em 0.4em;
    border-radius: 3px;
    font-size: 85%;
  }
  .editor-preview pre, .editor-preview-side pre {
    background-color: #f6f8fa;
    border-radius: 3px;
    padding: 16px;
    overflow: auto;
    margin-bottom: 16px;
  }
  .editor-preview blockquote, .editor-preview-side blockquote {
    border-left: 4px solid #dfe2e5;
    padding-left: 1em;
    margin-left: 0;
    color: #6a737d;
  }
`;

interface EditResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: Resource | null;
  onSave: (r: Resource) => Promise<void> | void;
  isTermBase?: boolean;
}

export function EditResourceModal({
  isOpen,
  onClose,
  resource,
  onSave,
  isTermBase,
}: EditResourceModalProps) {
  const [name, setName] = useState("");
  // language picker state (used for header selects)
  const [languageOptions, setLanguageOptions] = useState<Partial<Language>[]>(
    []
  );
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingContent, setIsFetchingContent] = useState(false);
  // term-base specific fields
  const [srcHeader, setSrcHeader] = useState<string | null>(null);
  const [srcHeaderCode, setSrcHeaderCode] = useState<string | null>(null);
  const [trgHeaders, setTrgHeaders] = useState<string[]>([]);
  const [trgHeaderCodes, setTrgHeaderCodes] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [srcOpen, setSrcOpen] = useState(false);
  const [trgOpen, setTrgOpen] = useState(false);

  // SimpleMDE options for side-by-side preview
  const editorOptions = useMemo(() => {
    return {
      spellChecker: false,
      placeholder: "Type your markdown content here...",
      status: false,
      toolbar: [
        "bold",
        "italic",
        "heading",
        "|",
        "quote",
        "unordered-list",
        "ordered-list",
        "|",
        "link",
        "image",
        "code",
        "|",
        "preview",
        "side-by-side",
        "fullscreen",
        "|",
        "guide",
      ] as any,
      sideBySideFullscreen: false,
      minHeight: "300px",
      maxHeight: "400px",
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchIfNeeded() {
      if (!resource) {
        setName("");
        setContent("");
        setSrcHeader(null);
        setTrgHeaders([]);
        setIsSaved(false);
        return;
      }

      setName(resource.name || "");

      // set term-base specific fields when present
      // Source/Target header should default to the term-base languages
      // (first and second language) when available, falling back to any
      // saved headers returned by the resource.
      const firstLang = (resource.languages && resource.languages[0]) || null;
      const secondLang = (resource.languages && resource.languages[1]) || null;
      const srcVal = (resource as any).srcHeader ?? firstLang ?? null;
      setSrcHeader(srcVal ?? null);
      // try to detect a code for the initial source header using resource.languages
      let detectedSrcCode: string | null = null;
      if (srcVal) {
        if (typeof srcVal === "string") {
          const found = (resource.languages || []).find((l: any) => {
            if (!l) return false;
            if (typeof l === "string") return l === srcVal;
            return (l as any).name === srcVal || (l as any).code === srcVal;
          });
          if (found && typeof found !== "string" && (found as any).code) {
            detectedSrcCode = (found as any).code;
          } else {
            detectedSrcCode = null;
          }
        } else if (typeof srcVal === "object" && (srcVal as any).code) {
          detectedSrcCode = (srcVal as any).code;
        }
      }
      setSrcHeaderCode(detectedSrcCode);
      // initialize target headers as an array; if resource.trgHeader is present
      // allow comma-separated values or single value, otherwise default to
      // the second language when available.
      const existingTrg = (resource as any).trgHeader;
      const parsedTrg = existingTrg
        ? String(existingTrg).split(/,\s*/).filter(Boolean)
        : secondLang
        ? [secondLang]
        : [];
      setTrgHeaders(parsedTrg);
      // attempt to detect codes for any existing target headers
      const detectedTrgCodes: string[] = [];
      parsedTrg.forEach((val) => {
        if (!val) return;
        if (typeof val === "string") {
          const found = (resource.languages || []).find((l: any) => {
            if (!l) return false;
            if (typeof l === "string") return l === val;
            return l.name === val || l.code === val;
          });
          if (found && (found as any).code)
            detectedTrgCodes.push((found as any).code);
        }
      });
      setTrgHeaderCodes(detectedTrgCodes);
      setIsSaved(Boolean((resource as any).isSaved));

      // If resource already has content, use it. Otherwise try server API.
      if (resource.content) {
        setContent(resource.content || "");
        return;
      }

      // If this modal is editing a style guide, try fetching its content.
      // For term-base rows we skip remote text fetching (term-bases don't
      // use the style guide text endpoint).
      if (isTermBase) {
        // skip fetching style guide text for term-bases
        // but fetch language options to populate the header selects
        try {
          const resp = await getLanguages("");
          if (!cancelled) setLanguageOptions(resp?.data || []);
        } catch (e) {
          if (!cancelled) setLanguageOptions([]);
        }
        return;
      }
      try {
        setIsFetchingContent(true);
        const fetched = await getStyleGuideText(resource.id);
        if (!cancelled) {
          setContent(fetched || "");
        }
      } catch (err) {
        // ignore errors — leave content empty
        if (!cancelled) setContent("");
      } finally {
        if (!cancelled) setIsFetchingContent(false);
      }
    }

    fetchIfNeeded();

    return () => {
      cancelled = true;
    };
  }, [resource]);

  const handleClose = () => {
    if (isSaving) return;
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resource) return;
    setIsSaving(true);
    try {
      // Languages are not editable in this modal (removed field). Keep existing languages.
      const langs = resource.languages || [];

      const updated: Resource = {
        ...resource,
        name: name.trim() || resource.name,
        languages: langs,
        content: content,
      };

      // helper: try to resolve a language code from a name using options or resource.languages
      const findCodeForName = (name?: string | null): string | null => {
        if (!name) return null;
        // check currently loaded language options first
        const opt = (languageOptions || []).find((l: any) => {
          if (!l) return false;
          return (l as any).name === name || (l as any).code === name;
        });
        if (opt && (opt as any).code) return (opt as any).code;

        // fallback to resource.languages if present
        const fromRes = ((resource as any).languages || []).find((l: any) => {
          if (!l) return false;
          if (typeof l === "string") return l === name;
          return (l as any).name === name || (l as any).code === name;
        });
        if (fromRes && typeof fromRes !== "string" && (fromRes as any).code)
          return (fromRes as any).code;

        return null;
      };

      // include term-base metadata when applicable
      if (isTermBase) {
        // resolve source header code: prefer explicitly selected code, otherwise try to find code by name
        const resolvedSrcCode = srcHeaderCode ?? findCodeForName(srcHeader);
        (updated as any).srcHeader = resolvedSrcCode ?? srcHeader;

        // resolve target header codes: prefer already-collected codes; otherwise try to map names to codes
        let finalTrgCodes: string[] = [];
        if (trgHeaderCodes && trgHeaderCodes.length > 0) {
          finalTrgCodes = trgHeaderCodes;
        } else if (trgHeaders && trgHeaders.length > 0) {
          const mapped = trgHeaders
            .map((n) => findCodeForName(n) || null)
            .filter(Boolean) as string[];
          finalTrgCodes = mapped;
        }

        (updated as any).trgHeader =
          finalTrgCodes.length > 0
            ? finalTrgCodes.join(", ")
            : trgHeaders.join(", ");
        (updated as any).isSaved = isSaved;
      }

      await onSave(updated);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <style>{editorStyles}</style>
        <DialogHeader>
          <DialogTitle>Edit Resource</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="res-name" className="text-sm font-medium">
              Name
            </Label>
            <Input
              id="res-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Resource name"
              className="mt-1"
              required
            />
          </div>

          {/* Languages removed from modal per request */}

          {isTermBase && (
            <>
              <div>
                <Label htmlFor="res-src" className="text-sm font-medium">
                  Source Header
                </Label>
                <Popover open={srcOpen} onOpenChange={setSrcOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={srcOpen}
                      className="w-full justify-between h-9 text-sm rounded-md mt-1"
                    >
                      {srcHeader ?? "Select source header..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] p-0 max-h-[360px] overflow-y-auto"
                    style={{ zIndex: 9999 }}
                  >
                    <Command shouldFilter={false}>
                      <CommandInput
                        placeholder="Search language..."
                        className="h-9"
                        onValueChange={async (q) => {
                          try {
                            const resp = await getLanguages(q);
                            setLanguageOptions(resp?.data || []);
                          } catch (err) {
                            setLanguageOptions([]);
                          }
                        }}
                      />
                      <CommandList className="max-h-[300px] overflow-y-auto">
                        <CommandEmpty>No language found.</CommandEmpty>
                        <CommandGroup>
                          {languageOptions.map((lang) => (
                            <CommandItem
                              key={(lang as any).id || (lang as any).name}
                              value={(lang as any).name}
                              onSelect={() => {
                                setSrcHeader((lang as any).name || null);
                                setSrcHeaderCode((lang as any).code || null);
                                setSrcOpen(false);
                              }}
                            >
                              <Check
                                className={
                                  "mr-2 h-4 w-4 " +
                                  (srcHeader === (lang as any).name
                                    ? "opacity-100"
                                    : "opacity-0")
                                }
                              />
                              <div className="flex items-center gap-2">
                                <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-mono">
                                  {(lang as any).code?.toUpperCase() || ""}
                                </span>
                                {(lang as any).name}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="res-trg" className="text-sm font-medium">
                  Target Header
                </Label>
                <Popover open={trgOpen} onOpenChange={setTrgOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={trgOpen}
                      className="w-full justify-between h-9 text-sm rounded-md mt-1"
                    >
                      {trgHeaders.length > 0
                        ? trgHeaders.join(", ")
                        : "Select target headers..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] p-0 max-h-[360px] overflow-y-auto"
                    style={{ zIndex: 9999 }}
                  >
                    <Command shouldFilter={false}>
                      <CommandInput
                        placeholder="Search language..."
                        className="h-9"
                        onValueChange={async (q) => {
                          try {
                            const resp = await getLanguages(q);
                            setLanguageOptions(resp?.data || []);
                          } catch (err) {
                            setLanguageOptions([]);
                          }
                        }}
                      />
                      <CommandList className="max-h-[300px] overflow-y-auto">
                        <CommandEmpty>No language found.</CommandEmpty>
                        <CommandGroup>
                          {languageOptions.map((lang) => {
                            const name = (lang as any).name;
                            const selected = trgHeaders.includes(name);
                            return (
                              <CommandItem
                                key={(lang as any).id || name}
                                value={name}
                                onSelect={() => {
                                  // toggle name in the selected list
                                  setTrgHeaders((prev) =>
                                    prev.includes(name)
                                      ? prev.filter((p) => p !== name)
                                      : [...prev, name]
                                  );
                                  // also toggle the code for the language (if present)
                                  const code = (lang as any).code;
                                  if (code) {
                                    setTrgHeaderCodes((prev) =>
                                      prev.includes(code)
                                        ? prev.filter((c) => c !== code)
                                        : [...prev, code]
                                    );
                                  }
                                }}
                              >
                                <Check
                                  className={
                                    "mr-2 h-4 w-4 " +
                                    (selected ? "opacity-100" : "opacity-0")
                                  }
                                />
                                <div className="flex items-center gap-2">
                                  <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full font-mono">
                                    {(lang as any).code?.toUpperCase() || ""}
                                  </span>
                                  {name}
                                </div>
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="res-is-saved"
                  type="checkbox"
                  checked={isSaved}
                  onChange={(e) => setIsSaved(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="res-is-saved" className="text-sm font-medium">
                  Mark as saved
                </Label>
              </div>
            </>
          )}

          {!isTermBase && (
            <div>
              <Label className="text-sm font-medium">Content (Markdown)</Label>
              <div className="mt-2 [&_.CodeMirror]:min-h-[300px] [&_.CodeMirror]:max-h-[400px] [&_.CodeMirror-scroll]:min-h-[300px] [&_.CodeMirror-scroll]:max-h-[400px] [&_.CodeMirror-scroll]:overflow-y-auto">
                <SimpleMDE
                  value={content}
                  onChange={setContent}
                  options={editorOptions}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#3b82f6] hover:bg-[#2563eb]"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditResourceModal;
