import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("q");

  const tenants = await prisma.user.findMany({
    where: {
      role: "tenant",
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { email: { contains: search } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    },
    select: {
      id: true, name: true, email: true, phone: true,
      idType: true, idNumber: true, nationality: true,
      preferredLang: true, isActive: true, createdAt: true,
      leases: {
        where: { status: { notIn: ["cancelled", "checked_out"] } },
        take: 1,
        select: { id: true, status: true, unit: { select: { unitRef: true, property: { select: { titleFr: true } } } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(tenants);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, email, phone, idType, idNumber, nationality, preferredLang } = body;

  const tempPassword = Math.random().toString(36).slice(-8);
  const hash = await bcrypt.hash(tempPassword, 12);

  const tenant = await prisma.user.create({
    data: {
      name, email, phone, idType, idNumber, nationality,
      preferredLang: preferredLang ?? "fr",
      role: "tenant",
      password: hash,
    },
  });

  return NextResponse.json({ ...tenant, tempPassword }, { status: 201 });
}
