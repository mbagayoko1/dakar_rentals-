import type { Metadata } from "next";
import PropertiesClient from "./PropertiesClient";

export const metadata: Metadata = {
  title: "Propriétés à louer à Dakar",
  description:
    "Parcourez notre sélection de villas, appartements et studios à louer à Dakar et sur la Petite Côte du Sénégal.",
};

export default function PropertiesPage() {
  return <PropertiesClient />;
}
