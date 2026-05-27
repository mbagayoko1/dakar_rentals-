import { prisma } from "@/lib/db";
import UnitMatrix from "@/components/admin/UnitMatrix";

export const dynamic = "force-dynamic";

export default async function AdminUnitsPage() {
  const properties = await prisma.property.findMany({
    include: {
      units: {
        include: {
          leases: {
            where: { status: { notIn: ["cancelled", "checked_out"] } },
            take: 1,
            include: {
              tenant: { select: { id: true, name: true, phone: true } },
              payments: {
                where: { paymentType: "rent" },
                orderBy: { createdAt: "desc" },
                take: 1,
              },
            },
          },
        },
        orderBy: { unitRef: "asc" },
      },
    },
    orderBy: { titleFr: "asc" },
  });

  const today = new Date();

  const enriched = properties.map((p) => ({
    ...p,
    units: p.units.map((u) => {
      const activeLease = u.leases[0] ?? null;
      const lastPayment = activeLease?.payments[0] ?? null;
      const daysOverdue = activeLease?.nextDueDate
        ? Math.max(0, Math.floor((today.getTime() - new Date(activeLease.nextDueDate).getTime()) / 86400000))
        : 0;
      return { ...u, activeLease, lastPayment, daysOverdue };
    }),
  }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">
          Unités — Matrice d&apos;occupation
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Suivi en temps réel de toutes les unités par statut, locataire et loyer.
        </p>
      </div>
      <UnitMatrix properties={enriched} />
    </div>
  );
}
