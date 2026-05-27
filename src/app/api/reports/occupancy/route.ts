import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [unitCounts, leaseCounts, payments] = await Promise.all([
    prisma.unit.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.lease.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.payment.aggregate({
      where: { status: "confirmed" },
      _sum: { amountXof: true },
    }),
  ]);

  const byStatus: Record<string, number> = {};
  for (const row of unitCounts) byStatus[row.status] = row._count.id;

  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const occupied = byStatus["occupied"] ?? 0;
  const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;

  // Current month revenue
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthRevenue = await prisma.payment.aggregate({
    where: { status: "confirmed", confirmedAt: { gte: monthStart } },
    _sum: { amountXof: true },
  });

  return NextResponse.json({
    units: {
      total,
      vacant:      byStatus["vacant"]      ?? 0,
      reserved:    byStatus["reserved"]    ?? 0,
      occupied:    byStatus["occupied"]    ?? 0,
      maintenance: byStatus["maintenance"] ?? 0,
      dispute:     byStatus["dispute"]     ?? 0,
      occupancyRate,
    },
    leases: Object.fromEntries(leaseCounts.map((r) => [r.status, r._count.id])),
    revenue: {
      allTime: payments._sum.amountXof ?? 0,
      currentMonth: monthRevenue._sum.amountXof ?? 0,
    },
  });
}
