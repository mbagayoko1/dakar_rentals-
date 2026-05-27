import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const propertyId = searchParams.get("propertyId");
  const status = searchParams.get("status");

  const units = await prisma.unit.findMany({
    where: {
      ...(propertyId ? { propertyId } : {}),
      ...(status ? { status } : {}),
    },
    include: {
      property: { select: { id: true, titleFr: true, neighborhood: true, city: true } },
      leases: {
        where: { status: { notIn: ["cancelled", "checked_out"] } },
        take: 1,
        include: { tenant: { select: { id: true, name: true, phone: true, email: true } } },
      },
    },
    orderBy: [{ property: { titleFr: "asc" } }, { unitRef: "asc" }],
  });

  return NextResponse.json(units);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const unit = await prisma.unit.create({ data: body });
  return NextResponse.json(unit, { status: 201 });
}
