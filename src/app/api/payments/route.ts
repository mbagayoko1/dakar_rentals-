import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const leaseId = searchParams.get("leaseId");
  const status = searchParams.get("status");
  const provider = searchParams.get("provider");

  const payments = await prisma.payment.findMany({
    where: {
      ...(leaseId ? { leaseId } : {}),
      ...(status ? { status } : {}),
      ...(provider ? { provider } : {}),
    },
    include: {
      lease: {
        select: {
          id: true,
          unit: { select: { unitRef: true, property: { select: { titleFr: true } } } },
          tenant: { select: { id: true, name: true, phone: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json(payments);
}
