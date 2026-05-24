import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await prisma.testimonial.update({
      where: { id },
      data: {
        ...(body.quoteFr !== undefined && { quoteFr: body.quoteFr }),
        ...(body.quoteEn !== undefined && { quoteEn: body.quoteEn }),
        ...(body.author !== undefined && { author: body.author }),
        ...(body.roleFr !== undefined && { roleFr: body.roleFr }),
        ...(body.roleEn !== undefined && { roleEn: body.roleEn }),
        ...(body.order !== undefined && { order: Number(body.order) }),
        updatedAt: new Date(),
      },
    });
    return NextResponse.json(updated);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.testimonial.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
