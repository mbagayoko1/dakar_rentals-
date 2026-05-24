import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(property);
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await prisma.property.update({
      where: { id },
      data: {
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.titleFr !== undefined && { titleFr: body.titleFr }),
        ...(body.titleEn !== undefined && { titleEn: body.titleEn }),
        ...(body.type !== undefined && { type: body.type }),
        ...(body.neighborhood !== undefined && { neighborhood: body.neighborhood }),
        ...(body.city !== undefined && { city: body.city }),
        ...(body.priceMonthly !== undefined && { priceMonthly: Number(body.priceMonthly) }),
        ...(body.bedrooms !== undefined && { bedrooms: Number(body.bedrooms) }),
        ...(body.bathrooms !== undefined && { bathrooms: Number(body.bathrooms) }),
        ...(body.surfaceSqm !== undefined && { surfaceSqm: Number(body.surfaceSqm) }),
        ...(body.furnished !== undefined && { furnished: Boolean(body.furnished) }),
        ...(body.parking !== undefined && { parking: Boolean(body.parking) }),
        ...(body.pool !== undefined && { pool: Boolean(body.pool) }),
        ...(body.descriptionFr !== undefined && { descriptionFr: body.descriptionFr }),
        ...(body.descriptionEn !== undefined && { descriptionEn: body.descriptionEn }),
        ...(body.amenities !== undefined && {
          amenities: typeof body.amenities === "string" ? body.amenities : JSON.stringify(body.amenities),
        }),
        ...(body.images !== undefined && {
          images: typeof body.images === "string" ? body.images : JSON.stringify(body.images),
        }),
        ...(body.lat !== undefined && { lat: Number(body.lat) }),
        ...(body.lng !== undefined && { lng: Number(body.lng) }),
        ...(body.available !== undefined && { available: Boolean(body.available) }),
        ...(body.reference !== undefined && { reference: body.reference }),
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
    await prisma.property.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
