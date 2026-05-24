import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { dbPropertyToPublic } from "@/lib/propertyAdapter";
import PropertyDetailClient from "./PropertyDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const dbProp = await prisma.property.findUnique({ where: { slug } });
  if (!dbProp) return {};
  let firstImage = "";
  try { firstImage = JSON.parse(dbProp.images)[0] ?? ""; } catch { /* noop */ }
  return {
    title: dbProp.titleFr,
    description: dbProp.descriptionFr.slice(0, 160),
    openGraph: {
      title: dbProp.titleFr,
      description: dbProp.descriptionFr.slice(0, 160),
      images: firstImage ? [{ url: firstImage }] : [],
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const dbProp = await prisma.property.findUnique({ where: { slug } });
  if (!dbProp) notFound();

  const property = dbPropertyToPublic(dbProp);

  const dbRelated = await prisma.property.findMany({
    where: {
      id: { not: dbProp.id },
      OR: [{ neighborhood: dbProp.neighborhood }, { type: dbProp.type }],
    },
    take: 3,
  });
  const related = dbRelated.map(dbPropertyToPublic);

  return <PropertyDetailClient property={property} related={related} />;
}
