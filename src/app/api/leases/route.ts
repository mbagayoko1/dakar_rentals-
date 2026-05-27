import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const unitId = searchParams.get("unitId");
  const tenantId = searchParams.get("tenantId");

  const leases = await prisma.lease.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(unitId ? { unitId } : {}),
      ...(tenantId ? { tenantId } : {}),
    },
    include: {
      unit: { include: { property: { select: { id: true, titleFr: true, neighborhood: true } } } },
      tenant: { select: { id: true, name: true, phone: true, email: true } },
      payments: { orderBy: { createdAt: "desc" }, take: 3 },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(leases);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    unitId, tenantId, leaseType, startDate, endDate,
    rentXof, cautionXof, agencyFeeXof, syndicXof,
    billingDay, notes,
  } = body;

  // Validate unit is available
  const unit = await prisma.unit.findUnique({ where: { id: unitId } });
  if (!unit) return NextResponse.json({ error: "Unit not found" }, { status: 404 });
  if (unit.status !== "vacant" && unit.status !== "maintenance") {
    return NextResponse.json({ error: "Unit is not available" }, { status: 409 });
  }

  // Calculate next due date
  const start = new Date(startDate);
  const nextDue = new Date(start);
  nextDue.setDate(billingDay ?? 1);
  if (nextDue <= start) nextDue.setMonth(nextDue.getMonth() + 1);

  const lease = await prisma.lease.create({
    data: {
      unitId, tenantId, leaseType: leaseType ?? "long_term",
      status: "draft",
      startDate: start,
      endDate: endDate ? new Date(endDate) : null,
      rentXof, cautionXof,
      agencyFeeXof: agencyFeeXof ?? unit.agencyFeeXof,
      syndicXof: syndicXof ?? unit.syndicXof,
      billingDay: billingDay ?? 1,
      nextDueDate: nextDue,
      managerId: session.id,
      notes,
      icalUid: `dakar-rentals-${unitId}-${Date.now()}`,
    },
    include: {
      unit: true,
      tenant: { select: { id: true, name: true, phone: true, email: true } },
    },
  });

  return NextResponse.json(lease, { status: 201 });
}
