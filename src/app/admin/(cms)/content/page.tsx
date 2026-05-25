import { prisma } from "@/lib/db";
import ContentEditor from "@/components/admin/ContentEditor";

export default async function AdminContentPage() {
  const [contentRows, testimonials] = await Promise.all([
    prisma.pageContent.findMany(),
    prisma.testimonial.findMany({ orderBy: { order: "asc" } }),
  ]);

  const content: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const row of contentRows) {
    content[row.key] = { valueFr: row.valueFr, valueEn: row.valueEn };
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Page Content</h1>
        <p className="text-gray-500 text-sm mt-1">Edit text, headlines, and testimonials shown on the website.</p>
      </div>
      <ContentEditor initialContent={content} initialTestimonials={testimonials} />
    </div>
  );
}
