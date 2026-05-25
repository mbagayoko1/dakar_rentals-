import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus } from "lucide-react";
import PropertyActions from "@/components/admin/PropertyActions";

export default async function AdminPropertiesPage() {
  const properties = await prisma.property.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      titleFr: true,
      neighborhood: true,
      type: true,
      priceMonthly: true,
      available: true,
      reference: true,
      bedrooms: true,
      surfaceSqm: true,
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Properties</h1>
          <p className="text-gray-500 text-sm mt-1">{properties.length} listings total</p>
        </div>
        <Link
          href="/admin/properties/new"
          className="flex items-center gap-2 bg-[#0a1e3f] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Property
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs uppercase tracking-widest text-gray-400 border-b border-gray-100">
              <th className="px-6 py-3">Property</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Price / month</th>
              <th className="px-6 py-3">Details</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-medium text-[#0a1e3f] text-sm">{p.titleFr}</p>
                  <p className="text-gray-400 text-xs">{p.reference} · {p.neighborhood}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full capitalize">{p.type}</span>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-[#0a1e3f]">
                  {p.priceMonthly.toLocaleString("fr-FR")} XOF
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {p.bedrooms} ch · {p.surfaceSqm} m²
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.available ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.available ? "Available" : "Rented"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <PropertyActions id={p.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
