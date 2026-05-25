import { prisma } from "@/lib/db";
import SimplePageEditor from "@/components/admin/SimplePageEditor";

export default async function AdminContactPage() {
  const keys = ["contact.headline","contact.address","contact.phone","contact.email","contact.hours","contact.lat","contact.lng"];
  const rows = await prisma.pageContent.findMany({ where: { key: { in: keys } } });
  const content: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) content[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  const fields = [
    { key: "contact.headline",  label: "Page Headline",  multiline: true,  sameBothLangs: false },
    { key: "contact.address",   label: "Address",        multiline: false, sameBothLangs: false },
    { key: "contact.phone",     label: "Phone",          multiline: false, sameBothLangs: true  },
    { key: "contact.email",     label: "Email",          multiline: false, sameBothLangs: true  },
    { key: "contact.hours",     label: "Opening Hours",  multiline: false, sameBothLangs: false },
    { key: "contact.lat",       label: "Map Latitude",   multiline: false, sameBothLangs: true  },
    { key: "contact.lng",       label: "Map Longitude",  multiline: false, sameBothLangs: true  },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Contact — Page Content</h1>
        <p className="text-gray-500 text-sm mt-1">Edit contact details and map coordinates.</p>
      </div>
      <SimplePageEditor fields={fields} initialContent={content} />
    </div>
  );
}
