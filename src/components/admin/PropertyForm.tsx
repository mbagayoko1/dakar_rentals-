"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "./ImageUploader";

type PropertyData = {
  id?: string;
  slug?: string;
  titleFr?: string;
  titleEn?: string;
  type?: string;
  neighborhood?: string;
  city?: string;
  priceMonthly?: number;
  bedrooms?: number;
  bathrooms?: number;
  surfaceSqm?: number;
  furnished?: boolean;
  parking?: boolean;
  pool?: boolean;
  descriptionFr?: string;
  descriptionEn?: string;
  amenities?: string;
  images?: string;
  lat?: number;
  lng?: number;
  available?: boolean;
  reference?: string;
};

function parseImages(raw?: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PropertyForm({ initial }: { initial?: PropertyData }) {
  const router = useRouter();
  const isEdit = !!initial?.id;

  const [form, setForm] = useState({
    slug: initial?.slug ?? "",
    titleFr: initial?.titleFr ?? "",
    titleEn: initial?.titleEn ?? "",
    type: initial?.type ?? "villa",
    neighborhood: initial?.neighborhood ?? "",
    city: initial?.city ?? "Dakar",
    priceMonthly: String(initial?.priceMonthly ?? ""),
    bedrooms: String(initial?.bedrooms ?? ""),
    bathrooms: String(initial?.bathrooms ?? ""),
    surfaceSqm: String(initial?.surfaceSqm ?? ""),
    furnished: initial?.furnished ?? false,
    parking: initial?.parking ?? false,
    pool: initial?.pool ?? false,
    descriptionFr: initial?.descriptionFr ?? "",
    descriptionEn: initial?.descriptionEn ?? "",
    amenities: typeof initial?.amenities === "string"
      ? JSON.parse(initial.amenities ?? "[]").join(", ")
      : "",
    lat: String(initial?.lat ?? ""),
    lng: String(initial?.lng ?? ""),
    available: initial?.available ?? true,
    reference: initial?.reference ?? "",
  });

  const [images, setImages] = useState<string[]>(parseImages(initial?.images));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(key: string, value: string | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const amenitiesArr = form.amenities.split(",").map((s: string) => s.trim()).filter(Boolean);

    const body = {
      ...form,
      priceMonthly: Number(form.priceMonthly),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      surfaceSqm: Number(form.surfaceSqm),
      lat: Number(form.lat),
      lng: Number(form.lng),
      amenities: JSON.stringify(amenitiesArr),
      images: JSON.stringify(images),
    };

    try {
      const url = isEdit ? `/api/properties/${initial!.id}` : "/api/properties";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Save failed");
      } else {
        router.push("/admin/properties");
        router.refresh();
      }
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
  const labelCls = "block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-5">Basic Info</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Reference *</label>
            <input value={form.reference} onChange={(e) => set("reference", e.target.value)} required className={inputCls} placeholder="DKR-001" />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input value={form.slug} onChange={(e) => set("slug", e.target.value)} required className={inputCls} placeholder="villa-almadies-vue-mer" />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Title (French) *</label>
            <input value={form.titleFr} onChange={(e) => set("titleFr", e.target.value)} required className={inputCls} />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Title (English) *</label>
            <input value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} required className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Type *</label>
            <select value={form.type} onChange={(e) => set("type", e.target.value)} className={inputCls}>
              <option value="villa">Villa</option>
              <option value="appartement">Apartment</option>
              <option value="studio">Studio</option>
              <option value="bureau">Office</option>
              <option value="duplex">Duplex</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Neighborhood *</label>
            <input value={form.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} required className={inputCls} placeholder="Almadies" />
          </div>
          <div>
            <label className={labelCls}>City</label>
            <input value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Price / month (XOF) *</label>
            <input type="number" value={form.priceMonthly} onChange={(e) => set("priceMonthly", e.target.value)} required className={inputCls} placeholder="1500000" />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-5">Specifications</h2>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelCls}>Bedrooms *</label>
            <input type="number" value={form.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} required className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Bathrooms *</label>
            <input type="number" value={form.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} required className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Surface (m²) *</label>
            <input type="number" value={form.surfaceSqm} onChange={(e) => set("surfaceSqm", e.target.value)} required className={inputCls} />
          </div>
        </div>
        <div className="flex gap-6">
          {[
            { key: "furnished", label: "Furnished" },
            { key: "parking", label: "Parking" },
            { key: "pool", label: "Pool" },
            { key: "available", label: "Available" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form[key as keyof typeof form] as boolean}
                onChange={(e) => set(key, e.target.checked)}
                className="w-4 h-4 accent-[#0a1e3f]"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-5">Descriptions</h2>
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Description (French) *</label>
            <textarea value={form.descriptionFr} onChange={(e) => set("descriptionFr", e.target.value)} required rows={4} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Description (English) *</label>
            <textarea value={form.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} required rows={4} className={inputCls} />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-5">Media & Amenities</h2>
        <div className="space-y-6">
          <div>
            <label className={labelCls}>Amenities (comma-separated)</label>
            <input
              value={form.amenities}
              onChange={(e) => set("amenities", e.target.value)}
              className={inputCls}
              placeholder="Piscine, Parking, Sécurité 24h/24, Climatisation"
            />
          </div>
          <div>
            <label className={labelCls}>Photos</label>
            <ImageUploader images={images} onChange={setImages} />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <h2 className="font-semibold text-[#0a1e3f] mb-5">Location</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Latitude</label>
            <input type="number" step="any" value={form.lat} onChange={(e) => set("lat", e.target.value)} className={inputCls} placeholder="14.7167" />
          </div>
          <div>
            <label className={labelCls}>Longitude</label>
            <input type="number" step="any" value={form.lng} onChange={(e) => set("lng", e.target.value)} className={inputCls} placeholder="-17.4677" />
          </div>
        </div>
      </section>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create property"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
