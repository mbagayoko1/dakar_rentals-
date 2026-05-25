import { prisma } from "@/lib/db";
import AboutEditor from "@/components/admin/AboutEditor";

export default async function AdminAboutPage() {
  const keys = ["about.headline","about.body","about.body2","about.hero.image","about.values","about.team"];
  const rows = await prisma.pageContent.findMany({ where: { key: { in: keys } } });
  const content: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) content[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">À propos — Page Content</h1>
        <p className="text-gray-500 text-sm mt-1">Edit the about page hero, values, and team members.</p>
      </div>
      <AboutEditor initialContent={content} />
    </div>
  );
}
