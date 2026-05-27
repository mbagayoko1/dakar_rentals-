import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const unitId = searchParams.get("unitId");
  const priority = searchParams.get("priority");

  const requests = await prisma.maintenanceRequest.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(unitId ? { unitId } : {}),
      ...(priority ? { priority } : {}),
    },
    include: {
      unit: { include: { property: { select: { titleFr: true, neighborhood: true } } } },
      reportedBy: { select: { id: true, name: true, phone: true } },
      assignedTo: { select: { id: true, name: true } },
    },
    orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(requests);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { unitId, category, priority, description, images } = await req.json();
  const request = await prisma.maintenanceRequest.create({
    data: {
      unitId, category, priority: priority ?? "normal", description,
      images: images ? JSON.stringify(images) : null,
      reportedById: session.id,
      status: "open",
    },
    include: {
      unit: { include: { property: { select: { titleFr: true } } } },
      reportedBy: { select: { id: true, name: true } },
    },
  });
  return NextResponse.json(request, { status: 201 });
}
