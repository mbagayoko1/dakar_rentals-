import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const lease = await prisma.lease.findUnique({
    where: { id },
    include: {
      unit: { include: { property: true } },
      tenant: true,
      payments: { orderBy: { createdAt: "desc" } },
      notifications: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!lease) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(lease);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const { action, ...data } = body;

  const lease = await prisma.lease.findUnique({ where: { id }, include: { unit: true } });
  if (!lease) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // State machine transitions
  if (action === "check_in") {
    await prisma.$transaction([
      prisma.lease.update({ where: { id }, data: { status: "checked_in", checkInAt: new Date() } }),
      prisma.unit.update({ where: { id: lease.unitId }, data: { status: "occupied" } }),
    ]);
  } else if (action === "check_out") {
    await prisma.$transaction([
      prisma.lease.update({ where: { id }, data: { status: "checked_out", checkOutAt: new Date() } }),
      prisma.unit.update({ where: { id: lease.unitId }, data: { status: "vacant" } }),
    ]);
  } else if (action === "confirm") {
    await prisma.$transaction([
      prisma.lease.update({ where: { id }, data: { status: "confirmed" } }),
      prisma.unit.update({ where: { id: lease.unitId }, data: { status: "reserved" } }),
    ]);
  } else if (action === "cancel") {
    await prisma.$transaction([
      prisma.lease.update({ where: { id }, data: { status: "cancelled" } }),
      prisma.unit.update({ where: { id: lease.unitId }, data: { status: "vacant" } }),
    ]);
  } else if (action === "dispute") {
    await prisma.$transaction([
      prisma.lease.update({ where: { id }, data: { status: "disputed" } }),
      prisma.unit.update({ where: { id: lease.unitId }, data: { status: "dispute" } }),
    ]);
  } else {
    // Generic field update
    await prisma.lease.update({ where: { id }, data });
  }

  const updated = await prisma.lease.findUnique({
    where: { id },
    include: { unit: true, tenant: { select: { id: true, name: true, phone: true } } },
  });
  return NextResponse.json(updated);
}
