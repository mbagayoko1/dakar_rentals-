import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const properties = await prisma.property.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(properties);
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const property = await prisma.property.create({
      data: {
        slug: body.slug,
        titleFr: body.titleFr,
        titleEn: body.titleEn,
        type: body.type,
        neighborhood: body.neighborhood,
        city: body.city ?? "Dakar",
        priceMonthly: Number(body.priceMonthly),
        bedrooms: Number(body.bedrooms),
        bathrooms: Number(body.bathrooms),
        surfaceSqm: Number(body.surfaceSqm),
        furnished: Boolean(body.furnished),
        parking: Boolean(body.parking),
        pool: Boolean(body.pool),
        descriptionFr: body.descriptionFr,
        descriptionEn: body.descriptionEn,
        amenities: typeof body.amenities === "string" ? body.amenities : JSON.stringify(body.amenities ?? []),
        images: typeof body.images === "string" ? body.images : JSON.stringify(body.images ?? []),
        lat: Number(body.lat),
        lng: Number(body.lng),
        available: body.available !== false,
        reference: body.reference,
      },
    });
    return NextResponse.json(property, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
