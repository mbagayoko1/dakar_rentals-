import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  let event: Record<string, unknown>;
  try { event = JSON.parse(rawBody); } catch { return NextResponse.json({ received: true }); }

  try {
    const payToken = (event.pay_token ?? event.token) as string | undefined;
    if (!payToken) return NextResponse.json({ received: true });

    const status = (event.status ?? event.payment_status) as string | undefined;
    if (!["SUCCESS", "SUCCESSFUL", "COMPLETED"].includes((status ?? "").toUpperCase())) {
      return NextResponse.json({ received: true });
    }

    const idempotency = await prisma.paymentIdempotency.findUnique({ where: { key: `om:${payToken}` } });
    if (!idempotency) return NextResponse.json({ received: true });

    const payment = await prisma.payment.findUnique({
      where: { id: idempotency.paymentId },
      include: { lease: { include: { unit: true } } },
    });
    if (!payment || payment.status === "confirmed") return NextResponse.json({ received: true });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "confirmed",
        confirmedAt: new Date(),
        providerTxId: (event.txnid ?? event.transaction_id ?? payToken) as string,
        providerPayload: rawBody,
      },
    });

    if (payment.paymentType === "caution") {
      await prisma.lease.update({ where: { id: payment.leaseId }, data: { status: "confirmed" } });
      await prisma.unit.update({ where: { id: payment.lease.unitId }, data: { status: "reserved" } });
    } else if (payment.paymentType === "rent" && payment.lease.nextDueDate) {
      const next = new Date(payment.lease.nextDueDate);
      next.setMonth(next.getMonth() + 1);
      await prisma.lease.update({ where: { id: payment.leaseId }, data: { nextDueDate: next } });
    }
  } catch (err) {
    console.error("[webhook/orange-money] error:", err);
  }

  return NextResponse.json({ received: true });
}
