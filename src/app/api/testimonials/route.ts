import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(testimonials);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const testimonial = await prisma.testimonial.create({
      data: {
        quoteFr: body.quoteFr,
        quoteEn: body.quoteEn,
        author: body.author,
        roleFr: body.roleFr,
        roleEn: body.roleEn,
        order: Number(body.order ?? 0),
        updatedAt: new Date(),
      },
    });
    return NextResponse.json(testimonial, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
