import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { randomUUID } from "crypto";

// Gateway fee rates
const WAVE_FEE_RATE = 0.01; // 1%

function resolveAmount(lease: { rentXof: number; cautionXof: number; agencyFeeXof: number; syndicXof: number }, type: string): number {
  switch (type) {
    case "caution":    return lease.cautionXof;
    case "rent":       return lease.rentXof;
    case "agency_fee": return lease.agencyFeeXof;
    case "syndic":     return lease.syndicXof;
    default:           return lease.rentXof;
  }
}

function buildInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `DR-${year}-${rand}`;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { leaseId, paymentType, billingPeriod, displayCurrency } = await req.json();

  if (!leaseId || !paymentType) {
    return NextResponse.json({ error: "leaseId and paymentType are required" }, { status: 400 });
  }

  const lease = await prisma.lease.findUnique({
    where: { id: leaseId },
    include: { unit: true, tenant: true },
  });
  if (!lease) return NextResponse.json({ error: "Lease not found" }, { status: 404 });

  // Guard: prevent duplicate pending payments for same period
  if (billingPeriod) {
    const existing = await prisma.payment.findFirst({
      where: {
        leaseId,
        billingPeriod,
        paymentType,
        status: { in: ["initiated", "pending_provider"] },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Payment already pending", paymentId: existing.id }, { status: 409 });
    }
  }

  // Calculate amounts — always server-side
  const amountXof = resolveAmount(lease, paymentType);
  const gatewayFeeXof = Math.ceil(amountXof * WAVE_FEE_RATE);
  // Default: tenant absorbs Wave fee
  const feeAbsorbedBy = "tenant";
  const chargeXof = amountXof + gatewayFeeXof;

  // Mock FX rates (in production: fetch from fx_rates table)
  const fxRateToEur = 0.001525;
  const fxRateToUsd = 0.001667;

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      leaseId,
      initiatedById: session.id,
      paymentType,
      billingPeriod: billingPeriod ?? null,
      amountXof,
      gatewayFeeXof,
      feeAbsorbedBy,
      displayCurrency: displayCurrency ?? "XOF",
      fxRateToEur,
      fxRateToUsd,
      provider: "wave",
      status: "initiated",
      invoiceNumber: buildInvoiceNumber(),
    },
  });

  // ── MOCK Wave Checkout (replace with real Wave API call in production) ──
  const checkoutId = `wave-checkout-${randomUUID()}`;
  const checkoutUrl = `https://checkout.wave.com/c/${checkoutId}`;
  const waveLaunchUrl = `wave://pay?amount=${chargeXof}&ref=${payment.id}`;

  // Update payment with provider ref
  await prisma.payment.update({
    where: { id: payment.id },
    data: { providerRef: checkoutId, status: "pending_provider" },
  });

  // Store idempotency key
  await prisma.paymentIdempotency.create({
    data: { key: `wave:${checkoutId}`, paymentId: payment.id },
  });

  // If caution payment → update lease to deposit_pending
  if (paymentType === "caution") {
    await prisma.lease.update({
      where: { id: leaseId },
      data: { status: "deposit_pending", depositHoldUntil: new Date(Date.now() + 86400000) },
    });
  }

  return NextResponse.json({
    paymentId: payment.id,
    checkoutId,
    checkoutUrl,
    waveLaunchUrl,
    qrCodeUrl: `https://api.dakar-rentals.com/qr/${payment.id}.png`, // placeholder
    amountXof: chargeXof,
    gatewayFeeXof,
    feeAbsorbedBy,
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    // FX display (non-binding)
    displayEur: displayCurrency === "EUR" ? (amountXof * fxRateToEur).toFixed(2) : undefined,
    displayUsd: displayCurrency === "USD" ? (amountXof * fxRateToUsd).toFixed(2) : undefined,
  });
}
