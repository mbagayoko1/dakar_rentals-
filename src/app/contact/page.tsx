import { prisma } from "@/lib/db";
import ContactClient from "./ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const keys = [
    "contact.headline",
    "contact.address",
    "contact.phone",
    "contact.email",
    "contact.hours",
    "contact.lat",
    "contact.lng",
  ];
  const rows = await prisma.pageContent.findMany({ where: { key: { in: keys } } });
  const c: Record<string, { valueFr: string; valueEn: string }> = {};
  for (const r of rows) c[r.key] = { valueFr: r.valueFr, valueEn: r.valueEn };

  const lat = parseFloat(c["contact.lat"]?.valueFr ?? "14.7508");
  const lng = parseFloat(c["contact.lng"]?.valueFr ?? "-17.5236");

  return (
    <ContactClient
      headline={{
        fr: c["contact.headline"]?.valueFr ?? "Parlons de votre\nprojet.",
        en: c["contact.headline"]?.valueEn ?? "Let's talk about\nyour project.",
      }}
      address={{
        fr: c["contact.address"]?.valueFr ?? "Almadies, Dakar, Sénégal",
        en: c["contact.address"]?.valueEn ?? "Almadies, Dakar, Senegal",
      }}
      phone={c["contact.phone"]?.valueFr ?? "+221 33 867 00 00"}
      email={c["contact.email"]?.valueFr ?? "contact@dakar-rentals.com"}
      hours={{
        fr: c["contact.hours"]?.valueFr ?? "Lun–Sam, 8h–18h",
        en: c["contact.hours"]?.valueEn ?? "Mon–Sat, 8am–6pm",
      }}
      coordinates={{
        lat: isNaN(lat) ? 14.7508 : lat,
        lng: isNaN(lng) ? -17.5236 : lng,
      }}
    />
  );
}
