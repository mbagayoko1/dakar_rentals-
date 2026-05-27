import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import crypto from "crypto";

// Webhook endpoint — no JWT auth, HMAC-SHA256 only
// This would normally be in a separate service; in Next.js it's a route handler.

function verifyHmac(body: string, secret: string, signature: string): boolean {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("wave-signature") ?? "";
  const secret = process.env.WAVE_WEBHOOK_SECRET ?? "";

  // In production: enforce HMAC verification
  if (secret && !verifyHmac(rawBody, secret, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Acknowledge immediately (Wave retries if no 200 within 5s)
  const event = JSON.parse(rawBody);

  // Process asynchronously (in production: push to BullMQ queue)
  // Here we process inline for simplicity
  try {
    if (event.type === "checkout.completed") {
      const checkoutId = event.data?.id ?? event.data?.checkout_id;
      if (!checkoutId) return NextResponse.json({ received: true });

      const idempotency = await prisma.paymentIdempotency.findUnique({
        where: { key: `wave:${checkoutId}` },
      });
      if (!idempotency) return NextResponse.json({ received: true });

      const payment = await prisma.payment.findUnique({
        where: { id: idempotency.paymentId },
        include: { lease: { include: { unit: true } } },
      });
      if (!payment || payment.status === "confirmed") return NextResponse.json({ received: true });

      // Confirm payment
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "confirmed",
          confirmedAt: new Date(),
          providerTxId: event.data?.transaction_id ?? checkoutId,
          providerPayload: JSON.stringify(event.data),
        },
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
    }
  } catch (err) {
    console.error("[webhook/wave] processing error:", err);
    // Still return 200 to prevent Wave from retrying indefinitely
  }

  return NextResponse.json({ received: true });
}
