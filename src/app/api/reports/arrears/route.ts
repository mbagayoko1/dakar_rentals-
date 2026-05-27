import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const today = new Date();

  const overdueLeases = await prisma.lease.findMany({
    where: {
      status: { in: ["checked_in", "disputed"] },
      leaseType: "long_term",
      nextDueDate: { lt: today },
    },
    include: {
      unit: { include: { property: { select: { titleFr: true, neighborhood: true } } } },
      tenant: { select: { id: true, name: true, phone: true, email: true } },
      payments: {
        where: { status: "confirmed", paymentType: "rent" },
        orderBy: { confirmedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { nextDueDate: "asc" },
  });

  const arrears = overdueLeases.map((lease) => {
    const dueDate = new Date(lease.nextDueDate!);
    const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / 86400000);
    return {
      leaseId: lease.id,
      unit: `${lease.unit.unitRef} · ${lease.unit.property.titleFr}`,
      neighborhood: lease.unit.property.neighborhood,
      tenant: lease.tenant,
      rentXof: lease.rentXof,
      nextDueDate: lease.nextDueDate,
      daysOverdue,
      status: lease.status,
      lastPaymentDate: lease.payments[0]?.confirmedAt ?? null,
    };
  });

  return NextResponse.json(arrears);
}
