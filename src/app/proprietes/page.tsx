import type { Metadata } from "next";
import PropertiesClient from "./PropertiesClient";
import { prisma } from "@/lib/db";
import { dbPropertyToPublic } from "@/lib/propertyAdapter";

export const metadata: Metadata = {
  title: "Propriétés à louer à Dakar",
  description:
    "Parcourez notre sélection de villas, appartements et studios à louer à Dakar et sur la Petite Côte du Sénégal.",
};

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  const dbProperties = await prisma.property.findMany({ orderBy: { createdAt: "desc" } });
  const properties = dbProperties.map(dbPropertyToPublic);
  return <PropertiesClient properties={properties} />;
}
