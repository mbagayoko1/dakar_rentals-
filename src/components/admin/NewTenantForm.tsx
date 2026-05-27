"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Copy, CheckCircle } from "lucide-react";

const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#0a1e3f] transition-colors bg-white";
const labelCls = "block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5";

export default function NewTenantForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    nationality: "", idType: "", idNumber: "",
    preferredLang: "fr",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ id: string; name: string; tempPassword: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur création");
      setCreated({ id: data.id, name: data.name, tempPassword: data.tempPassword });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur serveur");
    } finally {
      setSaving(false);
    }
  }

  function copy() {
    if (created) navigator.clipboard.writeText(created.tempPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (created) {
    return (
      <div className="max-w-2xl">
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-green-700 font-semibold">
            <CheckCircle className="w-5 h-5" /> Locataire créé avec succès
          </div>
          <p className="text-sm text-gray-700">
            Le compte de <strong>{created.name}</strong> a été créé. Transmettez ce mot de passe temporaire au locataire :
          </p>
          <div className="flex items-center gap-3 bg-white border border-green-200 rounded-lg px-4 py-3">
            <code className="text-lg font-mono font-bold text-[#0a1e3f] flex-1 tracking-widest">
              {created.tempPassword}
            </code>
            <button onClick={copy} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700">
              {copied ? <CheckCircle className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copié" : "Copier"}
            </button>
          </div>
          <p className="text-xs text-gray-400">
            Le locataire pourra se connecter sur <strong>/espace-locataire</strong> avec son email ou téléphone et ce mot de passe.
          </p>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => router.push(`/admin/tenants/${created.id}`)}
              className="bg-[#0a1e3f] text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80"
            >
              Voir le profil
            </button>
            <button
              onClick={() => router.push("/admin/tenants/new")}
              className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
            >
              Créer un autre
            </button>
            <button
              onClick={() => router.push("/admin/leases/new")}
              className="border border-[#0a1e3f] text-[#0a1e3f] px-4 py-2 rounded-lg text-sm hover:bg-blue-50"
            >
              Créer un bail →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">Identité</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Nom complet *</label>
            <input required value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} placeholder="Amadou Diallo" />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} placeholder="amadou@email.com" />
          </div>
          <div>
            <label className={labelCls}>Téléphone</label>
            <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} placeholder="+221 77 000 00 00" />
          </div>
          <div>
            <label className={labelCls}>Nationalité</label>
            <input value={form.nationality} onChange={(e) => set("nationality", e.target.value)} className={inputCls} placeholder="Sénégalaise" />
          </div>
          <div>
            <label className={labelCls}>Langue préférée</label>
            <select value={form.preferredLang} onChange={(e) => set("preferredLang", e.target.value)} className={inputCls}>
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="wo">Wolof</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-[#0a1e3f] text-sm uppercase tracking-wide">Pièce d&apos;identité</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Type de pièce</label>
            <select value={form.idType} onChange={(e) => set("idType", e.target.value)} className={inputCls}>
              <option value="">— Sélectionner —</option>
              <option value="cni">CNI</option>
              <option value="passport">Passeport</option>
              <option value="resident_permit">Carte de séjour</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Numéro de pièce</label>
            <input value={form.idNumber} onChange={(e) => set("idNumber", e.target.value)} className={inputCls} placeholder="SN12345678" />
          </div>
        </div>
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-4 py-3">{error}</p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#0a1e3f] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 disabled:opacity-50">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Créer le locataire
        </button>
      </div>
    </form>
  );
}
