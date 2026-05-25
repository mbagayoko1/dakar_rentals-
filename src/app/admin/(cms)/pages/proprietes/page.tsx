import { prisma } from "@/lib/db";
import SimplePageEditor from "@/components/admin/SimplePageEditor";

export default async function AdminProprietesPage() {
  const rows = await prisma.pageContent.findMany({
    where: { key: { in: ["proprietes.headline", "proprietes.subheadline"] } },
  });
  const content: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) content[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  const fields = [
    { key: "proprietes.headline", label: "Page Headline", multiline: false },
    { key: "proprietes.subheadline", label: "Sub-headline", multiline: true },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Propriétés — Page Content</h1>
        <p className="text-gray-500 text-sm mt-1">Edit the heading and intro text shown on the listings page.</p>
      </div>
      <SimplePageEditor fields={fields} initialContent={content} />
    </div>
  );
}
