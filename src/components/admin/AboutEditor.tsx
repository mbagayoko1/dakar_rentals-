"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Check, Loader2, Plus, Trash2, Upload } from "lucide-react";

type Value = { n: string; titleFr: string; titleEn: string; descFr: string; descEn: string };
type TeamMember = { name: string; roleFr: string; roleEn: string; bioFr: string; bioEn: string; image: string };
type ContentMap = Record<string, { valueFr: string; valueEn: string }>;

function parse<T>(raw: string, fallback: T): T {
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

export default function AboutEditor({ initialContent }: { initialContent: ContentMap }) {
  const heroImageRef = useRef<HTMLInputElement>(null);
  const teamImageRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [headline, setHeadline] = useState({ fr: initialContent["about.headline"]?.valueFr ?? "", en: initialContent["about.headline"]?.valueEn ?? "" });
  const [body, setBody] = useState({ fr: initialContent["about.body"]?.valueFr ?? "", en: initialContent["about.body"]?.valueEn ?? "" });
  const [body2, setBody2] = useState({ fr: initialContent["about.body2"]?.valueFr ?? "", en: initialContent["about.body2"]?.valueEn ?? "" });
  const [heroImage, setHeroImage] = useState(initialContent["about.hero.image"]?.valueFr ?? "");
  const [values, setValues] = useState<Value[]>(parse(initialContent["about.values"]?.valueFr ?? "[]", []));
  const [team, setTeam] = useState<TeamMember[]>(parse(initialContent["about.team"]?.valueFr ?? "[]", []));

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingTeam, setUploadingTeam] = useState<number | null>(null);

  async function uploadFile(file: File, onDone: (url: string) => void, onLoading: (v: boolean) => void) {
    onLoading(true);
    const fd = new FormData();
    fd.append("files", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onDone(data.urls[0]);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      onLoading(false);
    }
  }

  function updateValue(idx: number, field: keyof Value, val: string) {
    setValues((prev) => prev.map((v, i) => i === idx ? { ...v, [field]: val } : v));
  }
  function updateTeam(idx: number, field: keyof TeamMember, val: string) {
    setTeam((prev) => prev.map((m, i) => i === idx ? { ...m, [field]: val } : m));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body_ = {
        "about.headline": { valueFr: headline.fr, valueEn: headline.en },
        "about.body": { valueFr: body.fr, valueEn: body.en },
        "about.body2": { valueFr: body2.fr, valueEn: body2.en },
        "about.hero.image": { valueFr: heroImage, valueEn: heroImage },
        "about.values": { valueFr: JSON.stringify(values), valueEn: "[]" },
        "about.team": { valueFr: JSON.stringify(team), valueEn: "[]" },
      };
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body_),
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
      {/* Hero section */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
        <h2 className="font-semibold text-[#0a1e3f]">Hero</h2>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Headline</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>Français</label><textarea value={headline.fr} onChange={(e) => setHeadline((h) => ({ ...h, fr: e.target.value }))} rows={2} className={inputCls} /></div>
            <div><label className={labelCls}>English</label><textarea value={headline.en} onChange={(e) => setHeadline((h) => ({ ...h, en: e.target.value }))} rows={2} className={inputCls} /></div>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Body paragraph 1</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>Français</label><textarea value={body.fr} onChange={(e) => setBody((b) => ({ ...b, fr: e.target.value }))} rows={4} className={inputCls} /></div>
            <div><label className={labelCls}>English</label><textarea value={body.en} onChange={(e) => setBody((b) => ({ ...b, en: e.target.value }))} rows={4} className={inputCls} /></div>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Body paragraph 2</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>Français</label><textarea value={body2.fr} onChange={(e) => setBody2((b) => ({ ...b, fr: e.target.value }))} rows={3} className={inputCls} /></div>
            <div><label className={labelCls}>English</label><textarea value={body2.en} onChange={(e) => setBody2((b) => ({ ...b, en: e.target.value }))} rows={3} className={inputCls} /></div>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Hero Image</p>
          <div className="flex items-center gap-4">
            {heroImage && (
              <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                <Image src={heroImage} alt="" fill className="object-cover" unoptimized={heroImage.startsWith("/uploads/")} sizes="96px" />
              </div>
            )}
            <input value={heroImage} onChange={(e) => setHeroImage(e.target.value)} className={`${inputCls} flex-1`} placeholder="https://… or upload →" />
            <label className="flex items-center gap-1 cursor-pointer text-xs border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-50 whitespace-nowrap">
              {uploadingHero ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />} Upload
              <input ref={heroImageRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, setHeroImage, setUploadingHero); }} />
            </label>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-[#0a1e3f]">Values ({values.length})</h2>
          <button type="button" onClick={() => setValues((v) => [...v, { n: String(v.length + 1).padStart(2, "0"), titleFr: "", titleEn: "", descFr: "", descEn: "" }])}
            className="flex items-center gap-2 text-sm border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        <div className="space-y-4">
          {values.map((v, idx) => (
            <div key={idx} className="border border-gray-100 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <input value={v.n} onChange={(e) => updateValue(idx, "n", e.target.value)} className="w-12 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-center font-mono focus:outline-none" />
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    <input value={v.titleFr} onChange={(e) => updateValue(idx, "titleFr", e.target.value)} className={inputCls} placeholder="Titre FR" />
                    <input value={v.titleEn} onChange={(e) => updateValue(idx, "titleEn", e.target.value)} className={inputCls} placeholder="Title EN" />
                  </div>
                </div>
                <button type="button" onClick={() => setValues((prev) => prev.filter((_, i) => i !== idx))} className="ml-3 p-1 text-gray-300 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <textarea value={v.descFr} onChange={(e) => updateValue(idx, "descFr", e.target.value)} rows={2} className={inputCls} placeholder="Description FR" />
                <textarea value={v.descEn} onChange={(e) => updateValue(idx, "descEn", e.target.value)} rows={2} className={inputCls} placeholder="Description EN" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-[#0a1e3f]">Team ({team.length})</h2>
          <button type="button" onClick={() => setTeam((t) => [...t, { name: "", roleFr: "", roleEn: "", bioFr: "", bioEn: "", image: "" }])}
            className="flex items-center gap-2 text-sm border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
            <Plus className="w-4 h-4" /> Add member
          </button>
        </div>
        <div className="space-y-5">
          {team.map((m, idx) => (
            <div key={idx} className="border border-gray-100 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <span className="text-sm font-medium text-gray-600">{m.name || `Member ${idx + 1}`}</span>
                <button type="button" onClick={() => setTeam((prev) => prev.filter((_, i) => i !== idx))} className="p-1 text-gray-300 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-4">
                {m.image && (
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image src={m.image} alt="" fill className="object-cover object-top" unoptimized={m.image.startsWith("/uploads/")} sizes="64px" />
                  </div>
                )}
                <input value={m.image} onChange={(e) => updateTeam(idx, "image", e.target.value)} className={`${inputCls} flex-1`} placeholder="Photo URL or upload →" />
                <label className="flex items-center gap-1 cursor-pointer text-xs border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-50 whitespace-nowrap">
                  {uploadingTeam === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />} Upload
                  <input ref={(el) => { teamImageRefs.current[idx] = el; }} type="file" accept="image/*" className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, (url) => updateTeam(idx, "image", url), (v) => setUploadingTeam(v ? idx : null)); }} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input value={m.name} onChange={(e) => updateTeam(idx, "name", e.target.value)} className={inputCls} placeholder="Full name" />
                <div className="grid grid-cols-2 gap-2">
                  <input value={m.roleFr} onChange={(e) => updateTeam(idx, "roleFr", e.target.value)} className={inputCls} placeholder="Rôle FR" />
                  <input value={m.roleEn} onChange={(e) => updateTeam(idx, "roleEn", e.target.value)} className={inputCls} placeholder="Role EN" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <textarea value={m.bioFr} onChange={(e) => updateTeam(idx, "bioFr", e.target.value)} rows={2} className={inputCls} placeholder="Bio FR" />
                <textarea value={m.bioEn} onChange={(e) => updateTeam(idx, "bioEn", e.target.value)} rows={2} className={inputCls} placeholder="Bio EN" />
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
