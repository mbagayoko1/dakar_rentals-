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

export default async function HomePage() {
  const [dbProperties, testimonials] = await Promise.all([
    prisma.property.findMany({ where: { available: true }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.testimonial.findMany({ orderBy: { order: "asc" } }),
  ]);
  const properties = dbProperties.map(dbPropertyToPublic);

  return (
    <>
      <HomeHero />
      <FeaturedProperties properties={properties} />
      <NeighborhoodShowcase />
      <NumbersStrip />
      <EditorialSection />
      <Testimonials testimonials={testimonials} />
    </>
  );
}
