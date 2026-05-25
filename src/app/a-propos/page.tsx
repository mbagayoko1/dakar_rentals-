import { prisma } from "@/lib/db";
import AboutClient from "./AboutClient";

export const dynamic = "force-dynamic";

function parse<T>(raw: string, fallback: T): T {
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

export default async function AboutPage() {
  const keys = [
    "about.headline",
    "about.body",
    "about.body2",
    "about.hero.image",
    "about.values",
    "about.team",
  ];
  const rows = await prisma.pageContent.findMany({ where: { key: { in: keys } } });
  const c: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) c[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  return (
    <AboutClient
      headline={{
        fr: c["about.headline"]?.valueFr ?? "Huit ans à raconter Dakar par ses espaces.",
        en: c["about.headline"]?.valueEn ?? "Eight years telling Dakar through its spaces.",
      }}
      body={{
        fr: c["about.body"]?.valueFr ?? "",
        en: c["about.body"]?.valueEn ?? "",
      }}
      body2={{
        fr: c["about.body2"]?.valueFr ?? "",
        en: c["about.body2"]?.valueEn ?? "",
      }}
      heroImage={
        c["about.hero.image"]?.valueFr ??
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=900&q=80"
      }
      values={parse(c["about.values"]?.valueFr ?? "[]", [])}
      team={parse(c["about.team"]?.valueFr ?? "[]", [])}
    />
  );
}
