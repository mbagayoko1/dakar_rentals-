import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { properties } from "@/data/properties";
import PropertyDetailClient from "./PropertyDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = properties.find((p) => p.slug === slug);
  if (!property) return {};

  return {
    title: property.title.fr,
    description: property.description.fr.slice(0, 160),
    openGraph: {
      title: property.title.fr,
      description: property.description.fr.slice(0, 160),
      images: [{ url: property.images[0] }],
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = properties.find((p) => p.slug === slug);
  if (!property) notFound();

  const related = properties
    .filter(
      (p) =>
        p.id !== property.id &&
        (p.neighborhood === property.neighborhood || p.type === property.type)
    )
    .slice(0, 3);

  return <PropertyDetailClient property={property} related={related} />;
}
