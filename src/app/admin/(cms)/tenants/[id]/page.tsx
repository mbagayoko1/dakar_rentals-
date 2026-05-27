import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Phone, Mail, CreditCard, Key, Wrench, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

function fmt(n: number) { return n.toLocaleString("fr-SN") + " FCFA"; }

const LEASE_STATUS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-500",
  deposit_pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  checked_in: "bg-green-50 text-green-700",
  checked_out: "bg-gray-100 text-gray-400",
  cancelled: "bg-red-50 text-red-400",
  disputed: "bg-red-100 text-red-700",
};

export default async function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const tenant = await prisma.user.findUnique({
    where: { id, role: "tenant" },
    include: {
      leases: {
        include: {
          unit: { include: { property: { select: { titleFr: true, neighborhood: true } } } },
          payments: { orderBy: { createdAt: "desc" }, take: 20 },
        },
        orderBy: { createdAt: "desc" },
      },
      maintenanceReported: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!tenant) notFound();

  const totalPaid = tenant.leases
    .flatMap((l) => l.payments)
    .filter((p) => p.status === "confirmed")
    .reduce((s, p) => s + p.amountXof, 0);

  const activeLease = tenant.leases.find((l) =>
    ["checked_in", "confirmed", "deposit_pending"].includes(l.status)
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <Link href="/admin/tenants" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Retour aux locataires
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">{tenant.name}</h1>
            <div className="flex items-center gap-4 mt-2">
              {tenant.phone && (
                <span className="flex items-center gap-1.5 text-sm text-gray-500"><Phone className="w-3.5 h-3.5" />{tenant.phone}</span>
              )}
              {tenant.email && (
                <span className="flex items-center gap-1.5 text-sm text-gray-500"><Mail className="w-3.5 h-3.5" />{tenant.email}</span>
              )}
            </div>
          </div>
          <Link
            href={`/tenant/${tenant.id}`}
            target="_blank"
            className="flex items-center gap-2 text-sm border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 text-gray-600"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Portail locataire
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: identity + KPIs */}
        <div className="space-y-5">
          {/* Identity card */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Profil</h2>
            {[
              { label: "Nationalité", value: tenant.nationality },
              { label: "Pièce d'identité", value: tenant.idType && tenant.idNumber ? `${tenant.idType.toUpperCase()} · ${tenant.idNumber}` : null },
              { label: "Langue", value: tenant.preferredLang === "fr" ? "Français" : tenant.preferredLang === "en" ? "English" : tenant.preferredLang },
              { label: "Locataire depuis", value: new Date(tenant.createdAt).toLocaleDateString("fr-SN", { year: "numeric", month: "long" }) },
            ].map(({ label, value }) =>
              value ? (
                <div key={label}>
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-sm text-gray-700 font-medium">{value}</p>
                </div>
              ) : null
            )}
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Baux", value: tenant.leases.length, icon: Key },
              { label: "Paiements", value: tenant.leases.flatMap(l => l.payments).filter(p => p.status === "confirmed").length, icon: CreditCard },
              { label: "Tickets", value: tenant.maintenanceReported.length, icon: Wrench },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <Icon className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                <p className="text-xl font-bold text-[#0a1e3f]">{value}</p>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
            ))}
          </div>

          {/* Total paid */}
          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
            <p className="text-xs text-green-600 uppercase tracking-wide mb-1">Total encaissé</p>
            <p className="text-2xl font-bold text-green-700">{fmt(totalPaid)}</p>
          </div>

          {/* Active lease quick info */}
          {activeLease && (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Bail actif</p>
              <p className="font-semibold text-[#0a1e3f] text-sm">{activeLease.unit.unitRef} · {activeLease.unit.property.titleFr}</p>
              <p className="text-xs text-gray-400">{activeLease.unit.property.neighborhood}</p>
              <p className="text-sm font-medium text-gray-700 mt-2">{fmt(activeLease.rentXof)}<span className="text-xs text-gray-400 font-normal"> / mois</span></p>
              {activeLease.nextDueDate && (
                <p className="text-xs text-gray-400 mt-1">
                  Prochaine échéance : {new Date(activeLease.nextDueDate).toLocaleDateString("fr-SN")}
                </p>
              )}
              <Link href={`/admin/leases/${activeLease.id}`} className="inline-block mt-3 text-xs text-[#0a1e3f] hover:underline">
                Gérer le bail →
              </Link>
            </div>
          )}
        </div>

        {/* Right: leases + payments + maintenance */}
        <div className="lg:col-span-2 space-y-6">
          {/* All leases */}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-[#0a1e3f] text-sm flex items-center gap-2"><Key className="w-4 h-4 text-gray-400" /> Baux</h2>
              <Link href="/admin/leases/new" className="text-xs text-[#0a1e3f] hover:underline">+ Nouveau bail</Link>
            </div>
            {tenant.leases.length === 0 ? (
              <p className="px-5 py-4 text-sm text-gray-400">Aucun bail enregistré.</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {tenant.leases.map((l) => (
                  <div key={l.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{l.unit.unitRef} · {l.unit.property.titleFr}</p>
                      <p className="text-xs text-gray-400">{fmt(l.rentXof)}/mois · démarré le {new Date(l.startDate).toLocaleDateString("fr-SN")}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEASE_STATUS[l.status] ?? "bg-gray-100 text-gray-500"}`}>
                        {l.status}
                      </span>
                      <Link href={`/admin/leases/${l.id}`} className="text-xs text-[#0a1e3f] hover:underline">Gérer</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment history */}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-[#0a1e3f] text-sm flex items-center gap-2"><CreditCard className="w-4 h-4 text-gray-400" /> Historique paiements</h2>
            </div>
            <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
              {tenant.leases.flatMap((l) => l.payments).length === 0 ? (
                <p className="px-5 py-4 text-sm text-gray-400">Aucun paiement.</p>
              ) : (
                tenant.leases.flatMap((l) =>
                  l.payments.map((p) => (
                    <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700 capitalize">{p.paymentType.replace("_", " ")} · {p.provider}</p>
                        <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString("fr-SN")}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-700">{fmt(p.amountXof)}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${p.status === "confirmed" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                          {p.status === "confirmed" ? "✓ Confirmé" : p.status}
                        </span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>

          {/* Maintenance */}
          {tenant.maintenanceReported.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-[#0a1e3f] text-sm flex items-center gap-2"><Wrench className="w-4 h-4 text-gray-400" /> Tickets maintenance</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {tenant.maintenanceReported.map((r) => (
                  <div key={r.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700 truncate max-w-xs">{r.description}</p>
                      <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString("fr-SN")} · {r.category}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === "resolved" ? "bg-green-50 text-green-700" : r.status === "in_progress" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
