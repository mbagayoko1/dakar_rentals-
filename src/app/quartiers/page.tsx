import { prisma } from "@/lib/db";
import QuartiersClient from "./QuartiersClient";

export const dynamic = "force-dynamic";

type NeighborhoodRaw = {
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  image: string;
};

function parse(raw: string): NeighborhoodRaw[] {
  try { return JSON.parse(raw) ?? []; } catch { return []; }
}

export default async function QuartiersPage() {
  const keys = ["quartiers.headline", "quartiers.subheadline", "quartiers.neighborhoods"];

  const [rows, propertyCounts] = await Promise.all([
    prisma.pageContent.findMany({ where: { key: { in: keys } } }),
    prisma.property.groupBy({ by: ["neighborhood"], _count: { id: true } }),
  ]);

  const c: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) c[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  const countMap: Record<string, number> = {};
  for (const row of propertyCounts) {
    if (row.neighborhood) countMap[row.neighborhood] = row._count.id;
  }

  const rawNeighborhoods = parse(c["quartiers.neighborhoods"]?.valueFr ?? "[]");

  const neighborhoods = rawNeighborhoods.map((n) => ({
    ...n,
    count: countMap[n.nameFr] ?? countMap[n.nameEn] ?? 0,
  }));

  return (
    <QuartiersClient
      headline={{
        fr: c["quartiers.headline"]?.valueFr ?? "Les quartiers\nde Dakar.",
        en: c["quartiers.headline"]?.valueEn ?? "Dakar's\nneighborhoods.",
      }}
      subheadline={{
        fr: c["quartiers.subheadline"]?.valueFr ?? "De la presqu'île du Cap-Vert à la Petite Côte, explorez chaque quartier et découvrez les biens disponibles.",
        en: c["quartiers.subheadline"]?.valueEn ?? "From the Cap-Vert peninsula to the Petite Côte, explore every neighborhood and discover available listings.",
      }}
      neighborhoods={neighborhoods}
    />
  );
}
