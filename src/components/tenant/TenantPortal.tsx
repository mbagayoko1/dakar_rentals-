"use client";

import { useState } from "react";
import { CheckCircle, Clock, AlertTriangle, Wrench, CreditCard, ChevronDown, Loader2 } from "lucide-react";

type MaintenanceRequest = {
  id: string; description: string; status: string; priority: string; createdAt: string;
};
type Payment = {
  id: string; status: string; paymentType: string; amountXof: number;
  provider: string; confirmedAt: string | null; invoiceNumber: string | null; createdAt: string;
};
type Unit = {
  id: string; unitRef: string;
  property: { titleFr: string; titleEn: string; neighborhood: string };
};
type Lease = {
  id: string; status: string; leaseType: string;
  rentXof: number; cautionXof: number; syndicXof: number;
  nextDueDate: string | null; startDate: string;
  unit: Unit;
  payments: Payment[];
};
type Tenant = { id: string; name: string; phone: string | null; email: string | null; preferredLang: string };

interface Props {
  tenant: Tenant;
  activeLease: Lease | null;
  maintenanceRequests: MaintenanceRequest[];
}

const PROVIDER_ICONS: Record<string, string> = {
  wave: "🌊", orange_money: "🟠", visa_mastercard: "💳", bank_transfer: "🏦", cash: "💵",
};

function formatXof(n: number) { return n.toLocaleString("fr-SN") + " FCFA"; }

export default function TenantPortal({ tenant, activeLease, maintenanceRequests }: Props) {
  const [payLoading, setPayLoading] = useState<"wave" | "om" | null>(null);
  const [payResult, setPayResult] = useState<string | null>(null);
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("other");
  const [submitting, setSubmitting] = useState(false);
  const [submitDone, setSubmitDone] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const today = new Date();
  const daysOverdue = activeLease?.nextDueDate
    ? Math.max(0, Math.floor((today.getTime() - new Date(activeLease.nextDueDate).getTime()) / 86400000))
    : 0;

  const currentMonthPayment = activeLease?.payments.find(
    (p) => p.paymentType === "rent" && p.status === "confirmed" &&
      p.confirmedAt && new Date(p.confirmedAt).getMonth() === today.getMonth()
  );

  async function handlePay(method: "wave" | "om") {
    if (!activeLease) return;
    setPayLoading(method);
    setPayResult(null);
    try {
      const endpoint = method === "wave"
        ? "/api/payments/initiate/wave"
        : "/api/payments/initiate/orange-money";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaseId: activeLease.id,
          paymentType: "rent",
          billingPeriod: activeLease.nextDueDate?.slice(0, 7) + "-01",
          ...(method === "om" ? { omPhone: tenant.phone, flow: "stk_push" } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");

      if (method === "wave" && data.checkoutUrl) {
        setPayResult(`✓ Lien Wave généré. Ouvrez : ${data.checkoutUrl}`);
      } else if (method === "om") {
        setPayResult(data.message ?? "Push Orange Money envoyé.");
      }
    } catch (e: unknown) {
      setPayResult(`Erreur: ${e instanceof Error ? e.message : "Réessayez"}`);
    } finally {
      setPayLoading(null);
    }
  }

  async function handleMaintenance(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLease) return;
    setSubmitting(true);
    try {
      await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId: activeLease.unit.id, category, description }),
      });
      setSubmitDone(true);
      setDescription("");
      setTimeout(() => { setSubmitDone(false); setMaintenanceOpen(false); }, 2500);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div className="pt-2">
        <h1 className="text-2xl font-[family-name:var(--font-fraunces)] text-[#0a1e3f]">
          Bonjour, {tenant.name.split(" ")[0]} 👋
        </h1>
        {activeLease && (
          <p className="text-sm text-gray-500 mt-1">
            {activeLease.unit.unitRef} · {activeLease.unit.property.titleFr} · {activeLease.unit.property.neighborhood}
          </p>
        )}
      </div>

      {/* No active lease */}
      {!activeLease && (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-gray-400 text-sm">Aucun bail actif. Contactez votre gestionnaire.</p>
        </div>
      )}

      {/* Rent card */}
      {activeLease && (
        <div className={`bg-white rounded-2xl border p-5 ${daysOverdue > 0 ? "border-red-200" : "border-gray-100"}`}>
          <p className="text-xs font-mono uppercase tracking-widest text-gray-400 mb-3">
            Loyer — {activeLease.nextDueDate
              ? new Date(activeLease.nextDueDate).toLocaleDateString("fr-SN", { month: "long", year: "numeric" })
              : "—"}
          </p>

          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-bold text-[#0a1e3f]">{formatXof(activeLease.rentXof)}</p>
              {activeLease.syndicXof > 0 && (
                <p className="text-xs text-gray-400 mt-0.5">+ {formatXof(activeLease.syndicXof)} syndic</p>
              )}
              <p className="text-xs text-gray-400 mt-0.5">
                ≈ {(activeLease.rentXof * 0.001525).toFixed(0)} € (indicatif)
              </p>
            </div>

            <div className="text-right">
              {currentMonthPayment ? (
                <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-sm px-3 py-1.5 rounded-full font-medium">
                  <CheckCircle className="w-4 h-4" /> Payé
                </span>
              ) : daysOverdue > 0 ? (
                <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 text-sm px-3 py-1.5 rounded-full font-medium">
                  <AlertTriangle className="w-4 h-4" /> {daysOverdue}j retard
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-sm px-3 py-1.5 rounded-full font-medium">
                  <Clock className="w-4 h-4" /> En attente
                </span>
              )}
              {activeLease.nextDueDate && (
                <p className="text-xs text-gray-400 mt-1">
                  Échéance : {new Date(activeLease.nextDueDate).toLocaleDateString("fr-SN")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment methods */}
      {activeLease && !currentMonthPayment && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-xs font-mono uppercase tracking-widest text-gray-400 mb-4">Payer avec</p>
          <div className="space-y-3">
            <button
              onClick={() => handlePay("wave")}
              disabled={!!payLoading}
              className="w-full flex items-center justify-between bg-[#1a73e8] text-white px-4 py-3.5 rounded-xl font-medium text-sm hover:bg-[#1557b0] transition-colors disabled:opacity-60"
            >
              <span className="flex items-center gap-3">
                <span className="text-xl">🌊</span>
                <span>Wave Sénégal</span>
              </span>
              {payLoading === "wave"
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <span className="text-white/60 text-xs">Paiement instantané</span>}
            </button>

            <button
              onClick={() => handlePay("om")}
              disabled={!!payLoading}
              className="w-full flex items-center justify-between bg-[#ff6200] text-white px-4 py-3.5 rounded-xl font-medium text-sm hover:bg-[#e05700] transition-colors disabled:opacity-60"
            >
              <span className="flex items-center gap-3">
                <span className="text-xl">🟠</span>
                <span>Orange Money</span>
              </span>
              {payLoading === "om"
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <span className="text-white/60 text-xs">Push USSD</span>}
            </button>

            <button
              disabled
              className="w-full flex items-center justify-between bg-gray-50 text-gray-400 px-4 py-3.5 rounded-xl font-medium text-sm cursor-not-allowed border border-gray-100"
            >
              <span className="flex items-center gap-3">
                <span className="text-xl">💳</span>
                <span>Carte Visa / Mastercard</span>
              </span>
              <span className="text-xs">Bientôt disponible</span>
            </button>
          </div>

          {payResult && (
            <div className={`mt-4 p-3 rounded-xl text-sm ${payResult.startsWith("Erreur") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
              {payResult}
            </div>
          )}
        </div>
      )}

      {/* Payment history */}
      {activeLease && activeLease.payments.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <button
            onClick={() => setHistoryOpen((o) => !o)}
            className="w-full flex items-center justify-between px-5 py-4 text-sm font-medium text-[#0a1e3f]"
          >
            <span className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-gray-400" />
              Historique ({activeLease.payments.filter((p) => p.status === "confirmed").length} paiements)
            </span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${historyOpen ? "rotate-180" : ""}`} />
          </button>
          {historyOpen && (
            <div className="border-t border-gray-100 divide-y divide-gray-50">
              {activeLease.payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {PROVIDER_ICONS[p.provider]} {formatXof(p.amountXof)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {p.paymentType.replace("_", " ")} · {new Date(p.createdAt).toLocaleDateString("fr-SN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${p.status === "confirmed" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                      {p.status === "confirmed" ? "✓" : p.status}
                    </span>
                    {p.invoiceNumber && (
                      <p className="text-xs text-gray-300 mt-0.5 font-mono">{p.invoiceNumber}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Maintenance */}
      {activeLease && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <button
            onClick={() => setMaintenanceOpen((o) => !o)}
            className="w-full flex items-center justify-between px-5 py-4 text-sm font-medium text-[#0a1e3f]"
          >
            <span className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-gray-400" />
              Signaler un problème
            </span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${maintenanceOpen ? "rotate-180" : ""}`} />
          </button>
          {maintenanceOpen && (
            <div className="border-t border-gray-100 p-5">
              {submitDone ? (
                <p className="text-sm text-green-600 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Demande envoyée. Votre gestionnaire a été notifié.
                </p>
              ) : (
                <form onSubmit={handleMaintenance} className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5 uppercase tracking-wide">Catégorie</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
                    >
                      <option value="plumbing">Plomberie</option>
                      <option value="electrical">Électricité</option>
                      <option value="ac">Climatisation</option>
                      <option value="security">Sécurité</option>
                      <option value="structural">Structure</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5 uppercase tracking-wide">Description</label>
                    <textarea
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      placeholder="Décrivez le problème…"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#0a1e3f] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Envoyer la demande
                  </button>
                </form>
              )}

              {/* Recent requests */}
              {maintenanceRequests.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Mes demandes récentes</p>
                  {maintenanceRequests.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs border-l-2 border-gray-100 pl-2">
                      <span className="text-gray-600 truncate max-w-48">{r.description.slice(0, 60)}</span>
                      <span className={`ml-2 shrink-0 px-1.5 py-0.5 rounded-full ${
                        r.status === "resolved" ? "bg-green-50 text-green-600"
                        : r.status === "in_progress" ? "bg-blue-50 text-blue-600"
                        : "bg-amber-50 text-amber-700"
                      }`}>{r.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Contact info */}
      <div className="text-center text-xs text-gray-400 py-4">
        <p>Besoin d&apos;aide ? Appelez votre gestionnaire</p>
        <a href="tel:+221338670000" className="text-[#0a1e3f] font-medium mt-0.5 block">+221 33 867 00 00</a>
      </div>
    </div>
  );
}
