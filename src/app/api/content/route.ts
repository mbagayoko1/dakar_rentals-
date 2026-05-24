import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const rows = await prisma.pageContent.findMany();
  const content: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const row of rows) {
    content[row.key] = { valueFr: row.valueFr, valueEn: row.valueEn };
  }
  return NextResponse.json(content);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const updates: Record<string, { valueFr: string; valueEn: string }> = await req.json();
    const ops = Object.entries(updates).map(([key, val]) =>
      prisma.pageContent.upsert({
        where: { key },
        update: { valueFr: val.valueFr, valueEn: val.valueEn, updatedAt: new Date() },
        create: { key, valueFr: val.valueFr, valueEn: val.valueEn, updatedAt: new Date() },
      })
    );
    await Promise.all(ops);
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
