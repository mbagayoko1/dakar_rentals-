"use client";

import { useState } from "react";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";

type ContentMap = Record<string, { valueFr: string; valueEn: string }>;

type Testimonial = {
  id: string;
  quoteFr: string;
  quoteEn: string;
  author: string;
  roleFr: string;
  roleEn: string;
  order: number;
};

const SECTIONS = [
  {
    title: "Hero Section",
    keys: [
      { key: "hero.headline", label: "Headline" },
      { key: "hero.subhead", label: "Sub-headline" },
      { key: "hero.image", label: "Hero Image URL" },
    ],
  },
  {
    title: "About Section",
    keys: [
      { key: "about.headline", label: "Headline" },
      { key: "about.body", label: "Body text" },
    ],
  },
  {
    title: "Editorial Section",
    keys: [
      { key: "editorial.headline", label: "Headline" },
      { key: "editorial.body", label: "Body text" },
    ],
  },
];

function SaveButton({ saving, saved }: { saving: boolean; saved: boolean }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="flex items-center gap-2 bg-[#0a1e3f] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors disabled:opacity-50"
    >
      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
      {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
    </button>
  );
}

export default function ContentEditor({
  initialContent,
  initialTestimonials,
}: {
  initialContent: ContentMap;
  initialTestimonials: Testimonial[];
}) {
  const [content, setContent] = useState<ContentMap>(initialContent);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [contentSaving, setContentSaving] = useState(false);
  const [contentSaved, setContentSaved] = useState(false);

  function updateContent(key: string, lang: "valueFr" | "valueEn", value: string) {
    setContent((prev) => ({
      ...prev,
      [key]: { ...prev[key], [lang]: value },
    }));
    setContentSaved(false);
  }

  async function saveContent(e: React.FormEvent) {
    e.preventDefault();
    setContentSaving(true);
    await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    setContentSaving(false);
    setContentSaved(true);
    setTimeout(() => setContentSaved(false), 3000);
  }

  async function deleteTestimonial(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  }

  async function addTestimonial() {
    const res = await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quoteFr: "Nouvelle citation en français.",
        quoteEn: "New quote in English.",
        author: "Nouveau Client",
        roleFr: "Rôle, Quartier",
        roleEn: "Role, Neighborhood",
        order: testimonials.length,
      }),
    });
    const newT = await res.json();
    setTestimonials((prev) => [...prev, newT]);
  }

  async function saveTestimonial(t: Testimonial) {
    await fetch(`/api/testimonials/${t.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(t),
    });
  }

  function updateTestimonial(id: string, field: keyof Testimonial, value: string | number) {
    setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  }

  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
  const labelCls = "block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1";

  return (
    <div className="space-y-8">
      <form onSubmit={saveContent}>
        {SECTIONS.map((section) => (
          <div key={section.title} className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
            <h2 className="font-semibold text-[#0a1e3f] mb-5">{section.title}</h2>
            <div className="space-y-5">
              {section.keys.map(({ key, label }) => {
                const isImage = key.includes("image");
                const Tag = isImage ? "input" : key.includes("body") || key.includes("subhead") ? "textarea" : "input";
                return (
                  <div key={key}>
                    <p className="text-sm font-medium text-gray-700 mb-3">{label}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Français</label>
                        {Tag === "textarea" ? (
                          <textarea
                            value={content[key]?.valueFr ?? ""}
                            onChange={(e) => updateContent(key, "valueFr", e.target.value)}
                            rows={3}
                            className={inputCls}
                          />
                        ) : (
                          <input
                            value={content[key]?.valueFr ?? ""}
                            onChange={(e) => updateContent(key, "valueFr", e.target.value)}
                            className={inputCls}
                          />
                        )}
                      </div>
                      <div>
                        <label className={labelCls}>English</label>
                        {Tag === "textarea" ? (
                          <textarea
                            value={content[key]?.valueEn ?? ""}
                            onChange={(e) => updateContent(key, "valueEn", e.target.value)}
                            rows={3}
                            className={inputCls}
                          />
                        ) : (
                          <input
                            value={content[key]?.valueEn ?? ""}
                            onChange={(e) => updateContent(key, "valueEn", e.target.value)}
                            className={inputCls}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex justify-end">
          <SaveButton saving={contentSaving} saved={contentSaved} />
        </div>
      </form>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-[#0a1e3f]">Testimonials</h2>
          <button
            onClick={addTestimonial}
            className="flex items-center gap-2 text-sm text-[#0a1e3f] border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        <div className="space-y-6">
          {testimonials.map((t) => (
            <div key={t.id} className="border border-gray-100 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="grid grid-cols-2 gap-3 flex-1 mr-4">
                  <div>
                    <label className={labelCls}>Author</label>
                    <input
                      value={t.author}
                      onChange={(e) => updateTestimonial(t.id, "author", e.target.value)}
                      onBlur={() => saveTestimonial(t)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Order</label>
                    <input
                      type="number"
                      value={t.order}
                      onChange={(e) => updateTestimonial(t.id, "order", Number(e.target.value))}
                      onBlur={() => saveTestimonial(t)}
                      className={inputCls}
                    />
                  </div>
                </div>
                <button onClick={() => deleteTestimonial(t.id)} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Role (FR)</label>
                  <input value={t.roleFr} onChange={(e) => updateTestimonial(t.id, "roleFr", e.target.value)} onBlur={() => saveTestimonial(t)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Role (EN)</label>
                  <input value={t.roleEn} onChange={(e) => updateTestimonial(t.id, "roleEn", e.target.value)} onBlur={() => saveTestimonial(t)} className={inputCls} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Quote (FR)</label>
                  <textarea value={t.quoteFr} onChange={(e) => updateTestimonial(t.id, "quoteFr", e.target.value)} onBlur={() => saveTestimonial(t)} rows={3} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Quote (EN)</label>
                  <textarea value={t.quoteEn} onChange={(e) => updateTestimonial(t.id, "quoteEn", e.target.value)} onBlur={() => saveTestimonial(t)} rows={3} className={inputCls} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
