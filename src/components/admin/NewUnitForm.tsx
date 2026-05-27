"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

type Property = { id: string; titleFr: string; neighborhood: string };

const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
const labelCls = "block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5";

export default function NewUnitForm({ properties }: { properties: Property[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    propertyId: "", unitRef: "",
    bedrooms: "2", bathrooms: "1", surfaceSqm: "",
    furnished: false, hasParking: false, hasPool: false,
    baseRentXof: "", cautionMonths: "2",
    agencyFeeXof: "0", syndicXof: "0",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/units", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: form.propertyId,
          unitRef: form.unitRef,
          bedrooms: parseInt(form.bedrooms),
          bathrooms: parseInt(form.bathrooms),
          surfaceSqm: form.surfaceSqm ? parseFloat(form.surfaceSqm) : null,
          furnished: form.furnished,
          hasParking: form.hasParking,
          hasPool: form.hasPool,
          baseRentXof: parseInt(form.baseRentXof),
          cautionMonths: parseInt(form.cautionMonths),
          agencyFeeXof: parseInt(form.agencyFeeXof),
          syndicXof: parseInt(form.syndicXof),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur création");
      router.push("/admin/units");
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur serveur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Property + Reference */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">Localisation</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Propriété *</label>
            <select required value={form.propertyId} onChange={(e) => set("propertyId", e.target.value)} className={inputCls}>
              <option value="">— Choisir une propriété —</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.titleFr} · {p.neighborhood}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Référence unité *</label>
            <input required value={form.unitRef} onChange={(e) => set("unitRef", e.target.value)} className={inputCls} placeholder="A-101, Villa B, Studio 3…" />
          </div>
          <div>
            <label className={labelCls}>Surface (m²)</label>
            <input type="number" value={form.surfaceSqm} onChange={(e) => set("surfaceSqm", e.target.value)} className={inputCls} placeholder="80" />
          </div>
          <div>
            <label className={labelCls}>Chambres</label>
            <select value={form.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} className={inputCls}>
              {[0,1,2,3,4,5,6].map(n => <option key={n} value={n}>{n === 0 ? "Studio" : `${n} chambre${n > 1 ? "s" : ""}`}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Salles de bain</label>
            <select value={form.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} className={inputCls}>
              {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-6 pt-1">
          {[
            { key: "furnished", label: "Meublé" },
            { key: "hasParking", label: "Parking" },
            { key: "hasPool", label: "Piscine" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={form[key as keyof typeof form] as boolean}
                onChange={(e) => set(key, e.target.checked)}
                className="w-4 h-4 rounded"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Financials */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">Conditions financières</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Loyer de base (FCFA) *</label>
            <input required type="number" value={form.baseRentXof} onChange={(e) => set("baseRentXof", e.target.value)} className={inputCls} placeholder="350 000" />
          </div>
          <div>
            <label className={labelCls}>Caution (mois de loyer)</label>
            <select value={form.cautionMonths} onChange={(e) => set("cautionMonths", e.target.value)} className={inputCls}>
              <option value="1">1 mois</option>
              <option value="2">2 mois</option>
              <option value="3">3 mois</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Frais d&apos;agence (FCFA)</label>
            <input type="number" value={form.agencyFeeXof} onChange={(e) => set("agencyFeeXof", e.target.value)} className={inputCls} placeholder="350 000" />
          </div>
          <div>
            <label className={labelCls}>Syndic / mois (FCFA)</label>
            <input type="number" value={form.syndicXof} onChange={(e) => set("syndicXof", e.target.value)} className={inputCls} placeholder="25 000" />
          </div>
        </div>
        {form.baseRentXof && (
          <p className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
            Caution totale estimée : <strong>{(parseInt(form.baseRentXof || "0") * parseInt(form.cautionMonths)).toLocaleString("fr-SN")} FCFA</strong>
          </p>
        )}
      </div>

      {error && <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 disabled:opacity-50">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Créer l&apos;unité
        </button>
      </div>
    </form>
  );
}
