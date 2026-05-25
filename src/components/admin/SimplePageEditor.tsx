"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";

type Field = {
  key: string;
  label: string;
  multiline?: boolean;
  sameBothLangs?: boolean; // phone, email, coords — only one input
};

type ContentMap = Record<string, { valueFr: string; valueEn: string }>;

export default function SimplePageEditor({
  fields,
  initialContent,
}: {
  fields: Field[];
  initialContent: ContentMap;
}) {
  const [content, setContent] = useState<ContentMap>(initialContent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function update(key: string, lang: "valueFr" | "valueEn", val: string) {
    setContent((prev) => ({ ...prev, [key]: { ...prev[key], [lang]: val } }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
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
    <form onSubmit={handleSubmit}>
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
        {fields.map((f) => (
          <div key={f.key}>
            <p className="text-sm font-medium text-gray-700 mb-3">{f.label}</p>
            {f.sameBothLangs ? (
              <div>
                <label className={labelCls}>Value</label>
                {f.multiline ? (
                  <textarea
                    value={content[f.key]?.valueFr ?? ""}
                    onChange={(e) => {
                      update(f.key, "valueFr", e.target.value);
                      update(f.key, "valueEn", e.target.value);
                    }}
                    rows={2}
                    className={inputCls}
                  />
                ) : (
                  <input
                    value={content[f.key]?.valueFr ?? ""}
                    onChange={(e) => {
                      update(f.key, "valueFr", e.target.value);
                      update(f.key, "valueEn", e.target.value);
                    }}
                    className={inputCls}
                  />
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Français</label>
                  {f.multiline ? (
                    <textarea
                      value={content[f.key]?.valueFr ?? ""}
                      onChange={(e) => update(f.key, "valueFr", e.target.value)}
                      rows={3}
                      className={inputCls}
                    />
                  ) : (
                    <input
                      value={content[f.key]?.valueFr ?? ""}
                      onChange={(e) => update(f.key, "valueFr", e.target.value)}
                      className={inputCls}
                    />
                  )}
                </div>
                <div>
                  <label className={labelCls}>English</label>
                  {f.multiline ? (
                    <textarea
                      value={content[f.key]?.valueEn ?? ""}
                      onChange={(e) => update(f.key, "valueEn", e.target.value)}
                      rows={3}
                      className={inputCls}
                    />
                  ) : (
                    <input
                      value={content[f.key]?.valueEn ?? ""}
                      onChange={(e) => update(f.key, "valueEn", e.target.value)}
                      className={inputCls}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {error && (
        <p className="mt-4 text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
          {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
