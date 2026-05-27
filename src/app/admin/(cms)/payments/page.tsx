import { prisma } from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

const PROVIDER_LABELS: Record<string, string> = {
  wave: "Wave 🌊", orange_money: "Orange Money 🟠",
  visa_mastercard: "Carte 💳", bank_transfer: "Virement", cash: "Espèces",
};

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    include: {
      lease: {
        select: {
          unit: { select: { unitRef: true, property: { select: { titleFr: true } } } },
          tenant: { select: { name: true, phone: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totalConfirmed = payments
    .filter((p) => p.status === "confirmed")
    .reduce((s, p) => s + p.amountXof, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Paiements</h1>
          <p className="text-gray-500 text-sm mt-1">
            {payments.length} transaction{payments.length !== 1 ? "s" : ""} ·{" "}
            <span className="text-green-700 font-medium">{totalConfirmed.toLocaleString("fr-SN")} FCFA encaissés</span>
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {payments.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">Aucun paiement enregistré.</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                <th className="text-left px-6 py-3">Bien</th>
                <th className="text-left px-6 py-3">Locataire</th>
                <th className="text-left px-6 py-3">Type</th>
                <th className="text-left px-6 py-3">Montant</th>
                <th className="text-left px-6 py-3">Fournisseur</th>
                <th className="text-left px-6 py-3">Statut</th>
                <th className="text-left px-6 py-3">Date</th>
                <th className="px-6 py-3">Facture</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-3">
                    <div className="text-sm font-medium text-[#0a1e3f]">{p.lease.unit.unitRef}</div>
                    <div className="text-xs text-gray-400">{p.lease.unit.property.titleFr}</div>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">{p.lease.tenant.name}</td>
                  <td className="px-6 py-3">
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full capitalize">
                      {p.paymentType.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-3 font-medium text-sm text-gray-700">
                    {p.amountXof.toLocaleString("fr-SN")} FCFA
                    {p.gatewayFeeXof > 0 && (
                      <span className="text-xs text-gray-400 block">+{p.gatewayFeeXof.toLocaleString("fr-SN")} frais</span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-500">{PROVIDER_LABELS[p.provider] ?? p.provider}</td>
                  <td className="px-6 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      p.status === "confirmed" ? "bg-green-50 text-green-700"
                      : p.status === "failed"   ? "bg-red-50 text-red-600"
                      : p.status === "pending_provider" ? "bg-amber-50 text-amber-700"
                      : "bg-gray-100 text-gray-500"
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-xs text-gray-400">
                    {new Date(p.createdAt).toLocaleDateString("fr-SN")}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {p.status === "confirmed" ? (
                      <Link
                        href={`/admin/invoices/${p.id}`}
                        target="_blank"
                        className="text-xs text-[#0a1e3f] hover:underline font-mono"
                      >
                        {p.invoiceNumber ?? "Voir facture"}
                      </Link>
                    ) : (
                      <span className="text-gray-200">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
