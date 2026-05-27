import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { randomUUID } from "crypto";

const OM_FEE_RATE = 0.0175; // Orange Money ~1.75%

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

  const { leaseId, paymentType, billingPeriod, omPhone, flow } = await req.json();

  if (!leaseId || !paymentType) {
    return NextResponse.json({ error: "leaseId and paymentType are required" }, { status: 400 });
  }

  const lease = await prisma.lease.findUnique({
    where: { id: leaseId },
    include: { unit: true, tenant: true },
  });
  if (!lease) return NextResponse.json({ error: "Lease not found" }, { status: 404 });

  const amountXof = resolveAmount(lease, paymentType);
  const gatewayFeeXof = Math.ceil(amountXof * OM_FEE_RATE);
  const feeAbsorbedBy = "tenant";
  const chargeXof = amountXof + gatewayFeeXof;

  const payment = await prisma.payment.create({
    data: {
      leaseId,
      initiatedById: session.id,
      paymentType,
      billingPeriod: billingPeriod ?? null,
      amountXof,
      gatewayFeeXof,
      feeAbsorbedBy,
      provider: "orange_money",
      status: "initiated",
      invoiceNumber: buildInvoiceNumber(),
    },
  });

  const payToken = `om-${randomUUID()}`;

  await prisma.payment.update({
    where: { id: payment.id },
    data: { providerRef: payToken, status: "pending_provider" },
  });

  await prisma.paymentIdempotency.create({
    data: { key: `om:${payToken}`, paymentId: payment.id },
  });

  if (paymentType === "caution") {
    await prisma.lease.update({
      where: { id: leaseId },
      data: { status: "deposit_pending", depositHoldUntil: new Date(Date.now() + 86400000) },
    });
  }

  // Mock response based on flow type
  if (flow === "stk_push") {
    return NextResponse.json({
      paymentId: payment.id,
      flow: "stk_push",
      status: "push_sent",
      amountXof: chargeXof,
      message: "Composez #144# pour confirmer le paiement sur votre téléphone Orange Money.",
      phone: omPhone ?? lease.tenant.omPhone ?? lease.tenant.phone,
    });
  }

  // Web redirect flow
  const redirectUrl = `https://payment.orange.sn/c/${payToken}`;
  return NextResponse.json({
    paymentId: payment.id,
    flow: "web_redirect",
    redirectUrl,
    amountXof: chargeXof,
  });
}
