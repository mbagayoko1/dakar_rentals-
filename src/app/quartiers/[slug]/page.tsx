import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { dbPropertyToPublic } from "@/lib/propertyAdapter";
import QuartierDetailClient from "./QuartierDetailClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

type NeighborhoodRaw = {
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  image: string;
};

function parseNeighborhoods(raw: string): NeighborhoodRaw[] {
  try { return JSON.parse(raw) ?? []; } catch { return []; }
}

export default async function QuartierDetailPage({ params }: Props) {
  const { slug } = await params;

  const row = await prisma.pageContent.findUnique({
    where: { key: "quartiers.neighborhoods" },
  });

  const neighborhoods = parseNeighborhoods(row?.valueFr ?? "[]");
  const neighborhood = neighborhoods.find((n) => n.slug === slug);

  if (!neighborhood) notFound();

  const dbProperties = await prisma.property.findMany({
    where: { neighborhood: neighborhood.nameFr, available: true },
    orderBy: { createdAt: "desc" },
  });
  const listings = dbProperties.map(dbPropertyToPublic);

  return (
    <QuartierDetailClient
      neighborhood={neighborhood}
      listings={listings}
    />
  );
}
