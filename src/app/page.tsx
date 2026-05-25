import type { Metadata } from "next";
import HomeHero from "./_sections/HomeHero";
import FeaturedProperties from "./_sections/FeaturedProperties";
import NeighborhoodShowcase from "./_sections/NeighborhoodShowcase";
import NumbersStrip from "./_sections/NumbersStrip";
import EditorialSection from "./_sections/EditorialSection";
import Testimonials from "./_sections/Testimonials";
import { prisma } from "@/lib/db";
import { dbPropertyToPublic } from "@/lib/propertyAdapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "DaKar Rentals — Habiter Dakar, autrement",
  description:
    "L'agence de référence pour la location de prestige à Dakar. Villas, appartements et studios d'exception à Almadies, Mermoz, Plateau et sur la Petite Côte.",
};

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

export default async function HomePage() {
  const [dbProperties, testimonials, quartiersRow, propertyCounts] = await Promise.all([
    prisma.property.findMany({ where: { available: true }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.testimonial.findMany({ orderBy: { order: "asc" } }),
    prisma.pageContent.findUnique({ where: { key: "quartiers.neighborhoods" } }),
    prisma.property.groupBy({ by: ["neighborhood"], _count: { id: true } }),
  ]);

  const properties = dbProperties.map(dbPropertyToPublic);

  const countMap: Record<string, number> = {};
  for (const row of propertyCounts) {
    if (row.neighborhood) countMap[row.neighborhood] = row._count.id;
  }

  const neighborhoods = parseNeighborhoods(quartiersRow?.valueFr ?? "[]").map((n) => ({
    ...n,
    count: countMap[n.nameFr] ?? countMap[n.nameEn] ?? 0,
  }));

  return (
    <>
      <HomeHero />
      <FeaturedProperties properties={properties} />
      <NeighborhoodShowcase neighborhoods={neighborhoods} />
      <NumbersStrip />
      <EditorialSection />
      <Testimonials testimonials={testimonials} />
    </>
  );
}
