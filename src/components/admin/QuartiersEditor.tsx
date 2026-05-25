"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Loader2, Plus, Trash2, Upload } from "lucide-react";

type Neighborhood = {
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  image: string;
};

type ContentMap = Record<string, { valueFr: string; valueEn: string }>;

function parseNeighborhoods(raw: string): Neighborhood[] {
  try { return JSON.parse(raw) ?? []; } catch { return []; }
}

export default function QuartiersEditor({ initialContent }: { initialContent: ContentMap }) {
  const [headline, setHeadline] = useState({ fr: initialContent["quartiers.headline"]?.valueFr ?? "", en: initialContent["quartiers.headline"]?.valueEn ?? "" });
  const [subheadline, setSubheadline] = useState({ fr: initialContent["quartiers.subheadline"]?.valueFr ?? "", en: initialContent["quartiers.subheadline"]?.valueEn ?? "" });
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>(parseNeighborhoods(initialContent["quartiers.neighborhoods"]?.valueFr ?? "[]"));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  function updateNeighborhood(idx: number, field: keyof Neighborhood, value: string) {
    setNeighborhoods((prev) => prev.map((n, i) => i === idx ? { ...n, [field]: value } : n));
    setSaved(false);
  }

  function addNeighborhood() {
    setNeighborhoods((prev) => [...prev, { slug: "", nameFr: "", nameEn: "", descriptionFr: "", descriptionEn: "", image: "" }]);
  }

  function removeNeighborhood(idx: number) {
    if (!confirm("Remove this neighborhood?")) return;
    setNeighborhoods((prev) => prev.filter((_, i) => i !== idx));
  }

  async function uploadImage(idx: number, file: File) {
    setUploadingIdx(idx);
    const fd = new FormData();
    fd.append("files", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      updateNeighborhood(idx, "image", data.urls[0]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploadingIdx(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = {
        "quartiers.headline": { valueFr: headline.fr, valueEn: headline.en },
        "quartiers.subheadline": { valueFr: subheadline.fr, valueEn: subheadline.en },
        "quartiers.neighborhoods": { valueFr: JSON.stringify(neighborhoods), valueEn: "[]" },
      };
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
  const labelCls = "block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Page intro */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
        <h2 className="font-semibold text-[#0a1e3f]">Page Intro</h2>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Headline</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>Français</label><textarea value={headline.fr} onChange={(e) => setHeadline((h) => ({ ...h, fr: e.target.value }))} rows={2} className={inputCls} /></div>
            <div><label className={labelCls}>English</label><textarea value={headline.en} onChange={(e) => setHeadline((h) => ({ ...h, en: e.target.value }))} rows={2} className={inputCls} /></div>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Sub-headline</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>Français</label><textarea value={subheadline.fr} onChange={(e) => setSubheadline((h) => ({ ...h, fr: e.target.value }))} rows={3} className={inputCls} /></div>
            <div><label className={labelCls}>English</label><textarea value={subheadline.en} onChange={(e) => setSubheadline((h) => ({ ...h, en: e.target.value }))} rows={3} className={inputCls} /></div>
          </div>
        </div>
      </div>

      {/* Neighborhood cards */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-[#0a1e3f]">Neighborhoods ({neighborhoods.length})</h2>
          <button type="button" onClick={addNeighborhood} className="flex items-center gap-2 text-sm border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        <div className="space-y-6">
          {neighborhoods.map((n, idx) => (
            <div key={idx} className="border border-gray-100 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">{n.nameFr || `Neighborhood ${idx + 1}`}</span>
                <button type="button" onClick={() => removeNeighborhood(idx)} className="p-1 text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Image */}
              <div className="flex items-center gap-4">
                {n.image && (
                  <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image src={n.image} alt="" fill className="object-cover" unoptimized={n.image.startsWith("/uploads/")} sizes="96px" />
                  </div>
                )}
                <div className="flex-1">
                  <label className={labelCls}>Photo</label>
                  <div className="flex gap-2 items-center">
                    <input value={n.image} onChange={(e) => updateNeighborhood(idx, "image", e.target.value)} className={`${inputCls} flex-1`} placeholder="https://… or upload →" />
                    <label className="flex items-center gap-1 cursor-pointer text-xs border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors whitespace-nowrap">
                      {uploadingIdx === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(idx, f); }} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Slug */}
              <div>
                <label className={labelCls}>Slug (used in URL)</label>
                <input value={n.slug} onChange={(e) => updateNeighborhood(idx, "slug", e.target.value)} className={inputCls} placeholder="almadies" />
              </div>

              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelCls}>Name (FR)</label><input value={n.nameFr} onChange={(e) => updateNeighborhood(idx, "nameFr", e.target.value)} className={inputCls} /></div>
                <div><label className={labelCls}>Name (EN)</label><input value={n.nameEn} onChange={(e) => updateNeighborhood(idx, "nameEn", e.target.value)} className={inputCls} /></div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelCls}>Description (FR)</label><textarea value={n.descriptionFr} onChange={(e) => updateNeighborhood(idx, "descriptionFr", e.target.value)} rows={3} className={inputCls} /></div>
                <div><label className={labelCls}>Description (EN)</label><textarea value={n.descriptionEn} onChange={(e) => updateNeighborhood(idx, "descriptionEn", e.target.value)} rows={3} className={inputCls} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
          {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
