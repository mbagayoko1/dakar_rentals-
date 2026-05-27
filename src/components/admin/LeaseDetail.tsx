"use client";

import { useState } from "react";
import { CheckCircle, AlertTriangle, CreditCard, FileText, Loader2, Check } from "lucide-react";

type Payment = {
  id: string; status: string; paymentType: string; amountXof: number;
  provider: string; confirmedAt: Date | string | null; invoiceNumber: string | null;
  createdAt: Date | string;
};
type Notification = { id: string; trigger: string; channel: string; sentAt: Date | string | null };
type Lease = {
  id: string; status: string; leaseType: string;
  startDate: Date | string; endDate: Date | string | null; nextDueDate: Date | string | null;
  rentXof: number; cautionXof: number; agencyFeeXof: number; syndicXof: number;
  unit: { unitRef: string; property: { titleFr: string; neighborhood: string } };
  tenant: { id: string; name: string; phone: string | null; email: string | null };
  payments: Payment[];
  notifications: Notification[];
};

const STATUS_ACTIONS: Record<string, { label: string; action: string; color: string }[]> = {
  draft:           [{ label: "Confirmer dépôt", action: "confirm",   color: "bg-green-600" }],
  deposit_pending: [{ label: "Confirmer",        action: "confirm",   color: "bg-green-600" }],
  confirmed:       [{ label: "Check-in",          action: "check_in",  color: "bg-blue-600"  }, { label: "Annuler", action: "cancel", color: "bg-red-500" }],
  checked_in:      [{ label: "Check-out",         action: "check_out", color: "bg-gray-700"  }, { label: "Litige", action: "dispute", color: "bg-red-500" }],
  disputed:        [{ label: "Résoudre",          action: "check_in",  color: "bg-green-600" }],
};

function formatXof(n: number) { return n.toLocaleString("fr-SN") + " FCFA"; }

export default function LeaseDetail({ lease }: { lease: Lease }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [initiating, setInitiating] = useState<string | null>(null);
  const [payDone, setPayDone] = useState(false);

  async function runAction(action: string) {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(`/api/leases/${lease.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setMsg("✓ Mis à jour");
      setTimeout(() => window.location.reload(), 800);
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function initiatePayment(type: string) {
    setInitiating(type);
    try {
      const res = await fetch("/api/payments/initiate/wave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaseId: lease.id,
          paymentType: type,
          billingPeriod: type === "rent" && lease.nextDueDate
            ? new Date(lease.nextDueDate).toISOString().slice(0, 7) + "-01" : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPayDone(true);
      setTimeout(() => { setPayDone(false); window.location.reload(); }, 2000);
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Erreur paiement");
    } finally {
      setInitiating(null);
    }
  }

  const actions = STATUS_ACTIONS[lease.status] ?? [];
  const totalPaid = lease.payments.filter((p) => p.status === "confirmed").reduce((s, p) => s + p.amountXof, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* LEFT: lease info + actions */}
      <div className="lg:col-span-2 space-y-6">
        {/* Summary card */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Unité</p>
            <p className="font-semibold text-[#0a1e3f]">{lease.unit.unitRef} · {lease.unit.property.titleFr}</p>
            <p className="text-xs text-gray-400">{lease.unit.property.neighborhood}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Locataire</p>
            <p className="font-semibold text-[#0a1e3f]">{lease.tenant.name}</p>
            <p className="text-xs text-gray-400">{lease.tenant.phone ?? lease.tenant.email}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Loyer mensuel</p>
            <p className="font-semibold text-[#0a1e3f]">{formatXof(lease.rentXof)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Caution</p>
            <p className="font-semibold text-[#0a1e3f]">{formatXof(lease.cautionXof)}</p>
          </div>
          {lease.syndicXof > 0 && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Syndic / mois</p>
              <p className="text-sm text-gray-700">{formatXof(lease.syndicXof)}</p>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Prochaine échéance</p>
            <p className="text-sm text-gray-700">
              {lease.nextDueDate ? new Date(lease.nextDueDate).toLocaleDateString("fr-SN") : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Début</p>
            <p className="text-sm text-gray-700">{new Date(lease.startDate).toLocaleDateString("fr-SN")}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Total encaissé</p>
            <p className="font-semibold text-green-700">{formatXof(totalPaid)}</p>
          </div>
        </div>

        {/* State actions */}
        {actions.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <p className="text-sm font-medium text-gray-700 mb-4">Actions disponibles</p>
            <div className="flex gap-3 flex-wrap">
              {actions.map((a) => (
                <button
                  key={a.action}
                  onClick={() => runAction(a.action)}
                  disabled={busy}
                  className={`${a.color} text-white text-sm px-4 py-2 rounded-lg hover:opacity-80 transition-opacity disabled:opacity-50 flex items-center gap-2`}
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {a.label}
                </button>
              ))}
            </div>
            {msg && <p className="text-sm text-green-600 mt-3">{msg}</p>}
          </div>
        )}

        {/* Initiate payment */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <p className="text-sm font-medium text-gray-700 mb-4 flex items-center gap-2">
            <CreditCard className="w-4 h-4" /> Initier un paiement
          </p>
          <div className="flex gap-3 flex-wrap">
            {[
              { type: "caution",    label: "Caution" },
              { type: "rent",       label: "Loyer" },
              { type: "agency_fee", label: "Frais agence" },
              { type: "syndic",     label: "Syndic" },
            ].map(({ type, label }) => (
              <button
                key={type}
                onClick={() => initiatePayment(type)}
                disabled={!!initiating}
                className="text-sm border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center gap-1.5"
              >
                {initiating === type
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  : payDone
                  ? <Check className="w-3.5 h-3.5 text-green-600" />
                  : null}
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Payment history */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <p className="text-sm font-medium text-gray-700 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Historique des paiements
          </p>
          {lease.payments.length === 0 ? (
            <p className="text-sm text-gray-400">Aucun paiement enregistré.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wide border-b border-gray-50">
                  <th className="text-left py-2">Type</th>
                  <th className="text-left py-2">Montant</th>
                  <th className="text-left py-2">Fournisseur</th>
                  <th className="text-left py-2">Statut</th>
                  <th className="text-left py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lease.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 capitalize">{p.paymentType.replace("_", " ")}</td>
                    <td className="py-2 font-medium">{formatXof(p.amountXof)}</td>
                    <td className="py-2 capitalize text-gray-500">{p.provider.replace("_", " ")}</td>
                    <td className="py-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        p.status === "confirmed" ? "bg-green-50 text-green-700"
                        : p.status === "failed" ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-700"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-2 text-gray-400 text-xs">
                      {new Date(p.createdAt).toLocaleDateString("fr-SN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* RIGHT: notifications log */}
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <p className="text-sm font-medium text-gray-700 mb-4">Notifications envoyées</p>
          {lease.notifications.length === 0 ? (
            <p className="text-xs text-gray-400">Aucune notification.</p>
          ) : (
            <div className="space-y-3">
              {lease.notifications.map((n) => (
                <div key={n.id} className="text-xs border-l-2 border-gray-100 pl-3">
                  <div className="font-medium text-gray-700">{n.trigger.replace(/_/g, " ")}</div>
                  <div className="text-gray-400 mt-0.5">
                    {n.channel} · {n.sentAt ? new Date(n.sentAt).toLocaleDateString("fr-SN") : "pending"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <p className="text-sm font-medium text-gray-700 mb-3">Statut du bail</p>
          <div className={`inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg font-medium ${
            lease.status === "checked_in" ? "bg-green-50 text-green-700"
            : lease.status === "disputed"  ? "bg-red-50 text-red-700"
            : lease.status === "confirmed" ? "bg-blue-50 text-blue-700"
            : "bg-gray-100 text-gray-600"
          }`}>
            {lease.status === "checked_in" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {lease.status}
          </div>
        </div>
      </div>
    </div>
  );
}
