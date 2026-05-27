import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      lease: {
        select: {
          id: true,
          unit: { select: { unitRef: true, property: { select: { titleFr: true } } } },
          tenant: { select: { id: true, name: true, phone: true } },
        },
      },
    },
  });
  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(payment);
}

// Manually confirm a payment (cash / bank transfer / test)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { action } = await req.json();

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { lease: { include: { unit: true } } },
  });
  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (action === "confirm") {
    await prisma.payment.update({
      where: { id },
      data: { status: "confirmed", confirmedAt: new Date() },
    });

    // Advance lease state
    if (payment.paymentType === "caution") {
      await prisma.lease.update({ where: { id: payment.leaseId }, data: { status: "confirmed" } });
      await prisma.unit.update({ where: { id: payment.lease.unitId }, data: { status: "reserved" } });
    } else if (payment.paymentType === "rent" && payment.lease.nextDueDate) {
      const next = new Date(payment.lease.nextDueDate);
      next.setMonth(next.getMonth() + 1);
      await prisma.lease.update({ where: { id: payment.leaseId }, data: { nextDueDate: next } });
    }
  } else if (action === "fail") {
    await prisma.payment.update({
      where: { id },
      data: { status: "failed", failedAt: new Date(), failureReason: "Manually marked failed" },
    });
  }

  return NextResponse.json({ ok: true });
}
