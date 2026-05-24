import type { Metadata } from "next";
import HomeHero from "./_sections/HomeHero";
import FeaturedProperties from "./_sections/FeaturedProperties";
import NeighborhoodShowcase from "./_sections/NeighborhoodShowcase";
import NumbersStrip from "./_sections/NumbersStrip";
import EditorialSection from "./_sections/EditorialSection";
import Testimonials from "./_sections/Testimonials";

export const metadata: Metadata = {
  title: "DaKar Rentals — Habiter Dakar, autrement",
  description:
    "L'agence de référence pour la location de prestige à Dakar. Villas, appartements et studios d'exception à Almadies, Mermoz, Plateau et sur la Petite Côte.",
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeaturedProperties />
      <NeighborhoodShowcase />
      <NumbersStrip />
      <EditorialSection />
      <Testimonials />
    </>
  );
}
