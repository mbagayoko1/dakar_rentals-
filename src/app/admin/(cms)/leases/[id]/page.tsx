import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import LeaseDetail from "@/components/admin/LeaseDetail";

export const dynamic = "force-dynamic";

export default async function LeaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lease = await prisma.lease.findUnique({
    where: { id },
    include: {
      unit: { include: { property: true } },
      tenant: true,
      payments: { orderBy: { createdAt: "desc" } },
      notifications: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!lease) notFound();
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">
          Bail — {lease.unit.unitRef}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {lease.unit.property.titleFr} · {lease.tenant.name}
        </p>
      </div>
      <LeaseDetail lease={lease} />
    </div>
  );
}
