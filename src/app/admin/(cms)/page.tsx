import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { Building2, FileText, MessageSquare, TrendingUp, Users, CreditCard, Wrench, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getSession();
  const today = new Date();

  const [
    propCount, contentCount, testimonialCount, availableCount,
    unitStats, tenantCount, activeLeaseCount,
    monthRevenue, overdueLeases, openMaintenance,
  ] = await Promise.all([
    prisma.property.count(),
    prisma.pageContent.count(),
    prisma.testimonial.count(),
    prisma.property.count({ where: { available: true } }),
    prisma.unit.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.user.count({ where: { role: "tenant" } }),
    prisma.lease.count({ where: { status: "checked_in" } }),
    prisma.payment.aggregate({
      where: {
        status: "confirmed",
        confirmedAt: { gte: new Date(today.getFullYear(), today.getMonth(), 1) },
      },
      _sum: { amountXof: true },
    }),
    prisma.lease.findMany({
      where: { status: { in: ["checked_in", "disputed"] }, leaseType: "long_term", nextDueDate: { lt: today } },
      include: {
        unit: { include: { property: { select: { titleFr: true } } } },
        tenant: { select: { name: true, phone: true } },
      },
      orderBy: { nextDueDate: "asc" },
      take: 5,
    }),
    prisma.maintenanceRequest.count({ where: { status: { in: ["open", "in_progress"] } } }),
  ]);

  const unitByStatus: Record<string, number> = {};
  for (const r of unitStats) unitByStatus[r.status] = r._count.id;
  const totalUnits = Object.values(unitByStatus).reduce((a, b) => a + b, 0);

  const recentProperties = await prisma.property.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, titleFr: true, neighborhood: true, priceMonthly: true, available: true, reference: true },
  });

  const kpis = [
    { label: "Unités occupées", value: unitByStatus["occupied"] ?? 0, sub: `/ ${totalUnits} total`, icon: Building2, href: "/admin/units", color: "bg-blue-50 text-blue-600" },
    { label: "Locataires",      value: tenantCount,   sub: `${activeLeaseCount} baux actifs`, icon: Users,      href: "/admin/tenants",  color: "bg-indigo-50 text-indigo-600" },
    { label: "Litiges / retards", value: overdueLeases.length, sub: "loyers en retard", icon: AlertTriangle, href: "/admin/leases", color: "bg-red-50 text-red-600" },
    { label: "Revenu du mois",  value: ((monthRevenue._sum.amountXof ?? 0) / 1000).toFixed(0) + "K", sub: "FCFA encaissés", icon: CreditCard, href: "/admin/payments", color: "bg-green-50 text-green-600" },
    { label: "Biens publiés",   value: propCount,     sub: `${availableCount} disponibles`, icon: TrendingUp,  href: "/admin/properties", color: "bg-amber-50 text-amber-600" },
    { label: "Maintenance",     value: openMaintenance, sub: "tickets ouverts", icon: Wrench, href: "/admin/maintenance", color: "bg-orange-50 text-orange-600" },
    { label: "Contenu CMS",     value: contentCount,  sub: "clés de contenu",  icon: FileText,    href: "/admin/content",   color: "bg-purple-50 text-purple-600" },
    { label: "Témoignages",     value: testimonialCount, sub: "publiés",       icon: MessageSquare, href: "/admin/content", color: "bg-pink-50 text-pink-600" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">
          Bonjour, {session?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Vue d&apos;ensemble de votre portefeuille immobilier.</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {kpis.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow group">
              <div className={`inline-flex p-2.5 rounded-lg ${s.color} mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-[#0a1e3f] group-hover:text-[#c9a84c] transition-colors">{s.value}</p>
              <p className="text-gray-500 text-xs mt-0.5">{s.label}</p>
              <p className="text-gray-300 text-xs">{s.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Unit status strip */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-semibold text-[#0a1e3f] mb-4 text-sm">Statut des unités</h2>
          <div className="grid grid-cols-5 gap-2">
            {[
              { key: "occupied",    label: "Occupées",    color: "bg-blue-100 text-blue-700"   },
              { key: "vacant",      label: "Vacantes",    color: "bg-green-100 text-green-700" },
              { key: "reserved",    label: "Réservées",   color: "bg-amber-100 text-amber-700" },
              { key: "maintenance", label: "Maintenance", color: "bg-gray-100 text-gray-500"   },
              { key: "dispute",     label: "Litiges",     color: "bg-red-100 text-red-700"     },
            ].map((s) => (
              <div key={s.key} className={`rounded-lg p-3 text-center ${s.color}`}>
                <div className="text-xl font-bold">{unitByStatus[s.key] ?? 0}</div>
                <div className="text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
          <Link href="/admin/units" className="mt-4 inline-block text-xs text-[#0a1e3f] hover:underline">
            Voir la matrice complète →
          </Link>
        </div>

        {/* Arrears panel */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#0a1e3f] text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Loyers en retard
            </h2>
            <Link href="/admin/leases" className="text-xs text-gray-400 hover:underline">Tout voir</Link>
          </div>
          {overdueLeases.length === 0 ? (
            <p className="text-xs text-gray-400">Aucun retard de paiement. ✓</p>
          ) : (
            <div className="space-y-3">
              {overdueLeases.map((l) => {
                const days = Math.floor((today.getTime() - new Date(l.nextDueDate!).getTime()) / 86400000);
                return (
                  <div key={l.id} className="border-l-2 border-red-200 pl-3">
                    <p className="text-xs font-medium text-gray-700">{l.tenant.name}</p>
                    <p className="text-xs text-gray-400">{l.unit.unitRef} · {l.unit.property.titleFr}</p>
                    <p className="text-xs text-red-600 font-medium mt-0.5">
                      {days}j retard · {l.rentXof.toLocaleString("fr-SN")} FCFA
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent properties */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#0a1e3f]">Propriétés récentes</h2>
          <Link href="/admin/properties" className="text-sm text-[#c9a84c] hover:underline">Tout voir →</Link>
        </div>
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs uppercase tracking-widest text-gray-400 border-b border-gray-100">
              <th className="px-6 py-3">Propriété</th>
              <th className="px-6 py-3">Quartier</th>
              <th className="px-6 py-3">Prix / mois</th>
              <th className="px-6 py-3">Statut</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {recentProperties.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-medium text-[#0a1e3f] text-sm">{p.titleFr}</p>
                  <p className="text-gray-400 text-xs">{p.reference}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{p.neighborhood}</td>
                <td className="px-6 py-4 text-sm font-medium text-[#0a1e3f]">
                  {p.priceMonthly.toLocaleString("fr-FR")} FCFA
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.available ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.available ? "Disponible" : "Loué"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <Link href={`/admin/properties/${p.id}`} className="text-sm text-[#c9a84c] hover:underline">Modifier</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
