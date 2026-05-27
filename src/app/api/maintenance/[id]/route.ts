import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { status, assignedToId, priority } = await req.json();

  const data: Record<string, unknown> = {};
  if (status)       data.status = status;
  if (assignedToId) data.assignedToId = assignedToId;
  if (priority)     data.priority = priority;
  if (status === "resolved") data.resolvedAt = new Date();

  const request = await prisma.maintenanceRequest.update({ where: { id }, data });
  return NextResponse.json(request);
}
