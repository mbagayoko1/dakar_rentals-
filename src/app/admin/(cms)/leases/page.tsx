import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  draft:           "bg-gray-100 text-gray-500",
  deposit_pending: "bg-amber-50 text-amber-700",
  deposit_paid:    "bg-amber-100 text-amber-800",
  confirmed:       "bg-blue-50 text-blue-700",
  checked_in:      "bg-green-50 text-green-700",
  checked_out:     "bg-gray-100 text-gray-400",
  cancelled:       "bg-red-50 text-red-400",
  disputed:        "bg-red-100 text-red-700",
};

export default async function AdminLeasesPage() {
  const leases = await prisma.lease.findMany({
    include: {
      unit: { include: { property: { select: { titleFr: true, neighborhood: true } } } },
      tenant: { select: { id: true, name: true, phone: true } },
      payments: { where: { status: "confirmed" }, select: { id: true, amountXof: true, paymentType: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Baux</h1>
          <p className="text-gray-500 text-sm mt-1">{leases.length} bail{leases.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/admin/leases/new"
          className="flex items-center gap-2 bg-[#0a1e3f] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors"
        >
          <Plus className="w-4 h-4" /> Nouveau bail
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {leases.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">Aucun bail créé.</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                <th className="text-left px-6 py-3">Unité</th>
                <th className="text-left px-6 py-3">Locataire</th>
                <th className="text-left px-6 py-3">Type</th>
                <th className="text-left px-6 py-3">Loyer</th>
                <th className="text-left px-6 py-3">Prochaine échéance</th>
                <th className="text-left px-6 py-3">Statut</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leases.map((l) => {
                const totalPaid = l.payments.reduce((sum, p) => sum + p.amountXof, 0);
                return (
                  <tr key={l.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-sm text-[#0a1e3f]">{l.unit.unitRef}</div>
                      <div className="text-xs text-gray-400">{l.unit.property.titleFr} · {l.unit.property.neighborhood}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-700">{l.tenant.name}</div>
                      <div className="text-xs text-gray-400">{l.tenant.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${l.leaseType === "long_term" ? "bg-indigo-50 text-indigo-700" : "bg-purple-50 text-purple-700"}`}>
                        {l.leaseType === "long_term" ? "Long terme" : "Court séjour"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-700">
                      {l.rentXof.toLocaleString("fr-SN")} FCFA
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {l.nextDueDate
                        ? new Date(l.nextDueDate).toLocaleDateString("fr-SN")
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[l.status] ?? "bg-gray-100 text-gray-500"}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/admin/leases/${l.id}`} className="text-xs text-[#0a1e3f] hover:underline">
                        Gérer
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
