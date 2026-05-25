import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { Building2, FileText, MessageSquare, TrendingUp } from "lucide-react";

export default async function AdminDashboardPage() {
  const session = await getSession();
  const [propCount, contentCount, testimonialCount, availableCount] = await Promise.all([
    prisma.property.count(),
    prisma.pageContent.count(),
    prisma.testimonial.count(),
    prisma.property.count({ where: { available: true } }),
  ]);

  const recentProperties = await prisma.property.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, titleFr: true, neighborhood: true, priceMonthly: true, available: true, reference: true },
  });

  const stats = [
    { label: "Total Properties", value: propCount, icon: Building2, href: "/admin/properties", color: "bg-blue-50 text-blue-600" },
    { label: "Available Now", value: availableCount, icon: TrendingUp, href: "/admin/properties", color: "bg-green-50 text-green-600" },
    { label: "Page Content Keys", value: contentCount, icon: FileText, href: "/admin/content", color: "bg-amber-50 text-amber-600" },
    { label: "Testimonials", value: testimonialCount, icon: MessageSquare, href: "/admin/content", color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">
          Welcome back, {session?.name?.split(" ")[0]}
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here&apos;s what&apos;s happening with your listings.</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow group">
              <div className={`inline-flex p-2.5 rounded-lg ${s.color} mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-[#0a1e3f] group-hover:text-[#c9a84c] transition-colors">{s.value}</p>
              <p className="text-gray-500 text-sm mt-0.5">{s.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#0a1e3f]">Recent Properties</h2>
          <Link href="/admin/properties" className="text-sm text-[#c9a84c] hover:underline">
            View all →
          </Link>
        </div>
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs uppercase tracking-widest text-gray-400 border-b border-gray-100">
              <th className="px-6 py-3">Property</th>
              <th className="px-6 py-3">Neighborhood</th>
              <th className="px-6 py-3">Price / month</th>
              <th className="px-6 py-3">Status</th>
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
                  {p.priceMonthly.toLocaleString("fr-FR")} XOF
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.available ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.available ? "Available" : "Rented"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <Link href={`/admin/properties/${p.id}`} className="text-sm text-[#c9a84c] hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
