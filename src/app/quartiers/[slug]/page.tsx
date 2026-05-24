import { notFound } from "next/navigation";
import { NEIGHBORHOODS } from "@/lib/constants";
import QuartierDetailClient from "./QuartierDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

function slugToName(slug: string): string {
  return (
    NEIGHBORHOODS.find(
      (n) => n.toLowerCase().replace(/[^a-z0-9]/g, "-") === slug
    ) || ""
  );
}

export function generateStaticParams() {
  return NEIGHBORHOODS.map((n) => ({
    slug: n.toLowerCase().replace(/[^a-z0-9]/g, "-"),
  }));
}

export default async function QuartierDetailPage({ params }: Props) {
  const { slug } = await params;
  const name = slugToName(slug);
  if (!name) notFound();
  return <QuartierDetailClient name={name} />;
}
