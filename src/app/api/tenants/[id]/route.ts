import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const tenant = await prisma.user.findUnique({
    where: { id, role: "tenant" },
    include: {
      leases: { include: { unit: { include: { property: true } }, payments: { orderBy: { createdAt: "desc" }, take: 10 } } },
      notifications: { orderBy: { createdAt: "desc" }, take: 20 },
      maintenanceReported: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!tenant) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(tenant);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { name, email, phone, idType, idNumber, nationality, preferredLang, isActive } = await req.json();
  const tenant = await prisma.user.update({
    where: { id },
    data: { name, email, phone, idType, idNumber, nationality, preferredLang, isActive },
  });
  return NextResponse.json(tenant);
}
