"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

type Unit = { id: string; unitRef: string; baseRentXof: number; cautionMonths: number; agencyFeeXof: number; syndicXof: number; property: { titleFr: string; neighborhood: string } };
type Tenant = { id: string; name: string; phone: string | null; email: string | null };

const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
const labelCls = "block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5";

export default function NewLeaseForm({ units, tenants }: { units: Unit[]; tenants: Tenant[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    unitId: "", tenantId: "", leaseType: "long_term",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "", billingDay: "1",
    rentXof: "", cautionXof: "", agencyFeeXof: "", syndicXof: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  // Auto-fill financials when unit changes
  function onUnitChange(unitId: string) {
    const unit = units.find((u) => u.id === unitId);
    if (unit) {
      setForm((f) => ({
        ...f,
        unitId,
        rentXof: String(unit.baseRentXof),
        cautionXof: String(unit.baseRentXof * unit.cautionMonths),
        agencyFeeXof: String(unit.agencyFeeXof),
        syndicXof: String(unit.syndicXof),
      }));
    } else {
      set("unitId", unitId);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/leases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId: form.unitId,
          tenantId: form.tenantId,
          leaseType: form.leaseType,
          startDate: form.startDate,
          endDate: form.endDate || null,
          billingDay: parseInt(form.billingDay),
          rentXof: parseInt(form.rentXof),
          cautionXof: parseInt(form.cautionXof),
          agencyFeeXof: parseInt(form.agencyFeeXof || "0"),
          syndicXof: parseInt(form.syndicXof || "0"),
          notes: form.notes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur création");
      router.push(`/admin/leases/${data.id}`);
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur serveur");
    } finally {
      setSaving(false);
    }
  }

  const selectedUnit = units.find((u) => u.id === form.unitId);
  const totalFirstPayment = (parseInt(form.rentXof || "0") + parseInt(form.cautionXof || "0") + parseInt(form.agencyFeeXof || "0") + parseInt(form.syndicXof || "0"));

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Unit + Tenant */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">Parties</h2>
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Unité disponible *</label>
            <select required value={form.unitId} onChange={(e) => onUnitChange(e.target.value)} className={inputCls}>
              <option value="">— Choisir une unité vacante —</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.unitRef} — {u.property.titleFr} · {u.property.neighborhood} ({u.baseRentXof.toLocaleString("fr-SN")} FCFA/mois)
                </option>
              ))}
            </select>
            {units.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">Aucune unité vacante. Créez une unité d&apos;abord.</p>
            )}
          </div>
          <div>
            <label className={labelCls}>Locataire *</label>
            <select required value={form.tenantId} onChange={(e) => set("tenantId", e.target.value)} className={inputCls}>
              <option value="">— Choisir un locataire —</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.phone ? `· ${t.phone}` : t.email ? `· ${t.email}` : ""}
                </option>
              ))}
            </select>
            {tenants.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">Aucun locataire. Créez un locataire d&apos;abord.</p>
            )}
          </div>
        </div>
      </div>

      {/* Dates + Type */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">Durée & type</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Type de bail</label>
            <select value={form.leaseType} onChange={(e) => set("leaseType", e.target.value)} className={inputCls}>
              <option value="long_term">Long terme (mensuel)</option>
              <option value="short_term">Court séjour (journalier)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Jour de facturation</label>
            <select value={form.billingDay} onChange={(e) => set("billingDay", e.target.value)} className={inputCls}>
              {[1,5,10,15,20,25,28].map(d => <option key={d} value={d}>{d} du mois</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Date de début *</label>
            <input required type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Date de fin (optionnel)</label>
            <input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} className={inputCls} />
          </div>
        </div>
      </div>

      {/* Financials */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">
          Conditions financières
          {selectedUnit && <span className="ml-2 text-xs font-normal text-gray-400 normal-case">Pré-remplies depuis l&apos;unité</span>}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Loyer mensuel (FCFA) *</label>
            <input required type="number" value={form.rentXof} onChange={(e) => set("rentXof", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Caution (FCFA) *</label>
            <input required type="number" value={form.cautionXof} onChange={(e) => set("cautionXof", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Frais d&apos;agence (FCFA)</label>
            <input type="number" value={form.agencyFeeXof} onChange={(e) => set("agencyFeeXof", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Syndic / mois (FCFA)</label>
            <input type="number" value={form.syndicXof} onChange={(e) => set("syndicXof", e.target.value)} className={inputCls} />
          </div>
        </div>
        {totalFirstPayment > 0 && (
          <div className="bg-blue-50 rounded-lg px-4 py-3 text-sm">
            <p className="text-blue-800 font-medium">Premier versement estimé</p>
            <p className="text-blue-700 text-xs mt-1">
              Caution + Loyer + Frais agence + Syndic = <strong>{totalFirstPayment.toLocaleString("fr-SN")} FCFA</strong>
            </p>
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <label className={labelCls}>Notes internes</label>
        <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={3} className={inputCls + " resize-none"} placeholder="Observations sur le bail, conditions particulières…" />
      </div>

      {error && <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={saving || units.length === 0 || tenants.length === 0} className="flex items-center gap-2 bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 disabled:opacity-50">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Créer le bail
        </button>
      </div>
    </form>
  );
}
