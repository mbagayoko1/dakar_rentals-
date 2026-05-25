import { prisma } from "@/lib/db";
import QuartiersEditor from "@/components/admin/QuartiersEditor";

export default async function AdminQuartiersPage() {
  const rows = await prisma.pageContent.findMany({
    where: { key: { in: ["quartiers.headline", "quartiers.subheadline", "quartiers.neighborhoods"] } },
  });
  const content: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) content[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Quartiers — Page Content</h1>
        <p className="text-gray-500 text-sm mt-1">Edit the page intro and each neighborhood card.</p>
      </div>
      <QuartiersEditor initialContent={content} />
    </div>
  );
}
