import { prisma } from "@/lib/db";
import Link from "next/link";
import { UserPlus, Phone, Mail, CheckCircle, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminTenantsPage() {
  const tenants = await prisma.user.findMany({
    where: { role: "tenant" },
    include: {
      leases: {
        where: { status: { notIn: ["cancelled", "checked_out"] } },
        take: 1,
        include: {
          unit: { include: { property: { select: { titleFr: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Locataires</h1>
          <p className="text-gray-500 text-sm mt-1">{tenants.length} locataire{tenants.length !== 1 ? "s" : ""} enregistré{tenants.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/admin/tenants/new"
          className="flex items-center gap-2 bg-[#0a1e3f] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors"
        >
          <UserPlus className="w-4 h-4" /> Nouveau locataire
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {tenants.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">Aucun locataire enregistré.</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                <th className="text-left px-6 py-3">Locataire</th>
                <th className="text-left px-6 py-3">Contact</th>
                <th className="text-left px-6 py-3">Bien loué</th>
                <th className="text-left px-6 py-3">Statut bail</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {tenants.map((t) => {
                const activeLease = t.leases[0];
                return (
                  <tr key={t.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-sm text-[#0a1e3f]">{t.name}</div>
                      {t.nationality && <div className="text-xs text-gray-400">{t.nationality}</div>}
                    </td>
                    <td className="px-6 py-4">
                      {t.phone && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Phone className="w-3 h-3" /> {t.phone}
                        </div>
                      )}
                      {t.email && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                          <Mail className="w-3 h-3" /> {t.email}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {activeLease
                        ? `${activeLease.unit.unitRef} · ${activeLease.unit.property.titleFr}`
                        : <span className="text-gray-300 italic">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      {activeLease ? (
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                          activeLease.status === "checked_in"
                            ? "bg-blue-50 text-blue-700"
                            : activeLease.status === "confirmed"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {activeLease.status === "checked_in" ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {activeLease.status}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/tenants/${t.id}`}
                        className="text-xs text-[#0a1e3f] hover:underline"
                      >
                        Voir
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
