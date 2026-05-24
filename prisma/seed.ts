import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";
import { properties } from "../src/data/properties";
import path from "path";

const dbPath = path.resolve(__dirname, "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database…");

  // Admin user
  const hash = await bcrypt.hash(
    process.env.ADMIN_PASSWORD ?? "DaKar2024!",
    12
  );
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL ?? "admin@dakar-rentals.com" },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL ?? "admin@dakar-rentals.com",
      name: "Admin DaKar",
      password: hash,
      role: "admin",
    },
  });

  // Properties
  for (const p of properties) {
    await prisma.property.upsert({
      where: { reference: p.reference },
      update: {},
      create: {
        slug: p.slug,
        titleFr: p.title.fr,
        titleEn: p.title.en,
        type: p.type,
        neighborhood: p.neighborhood,
        city: p.city,
        priceMonthly: p.priceMonthly,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        surfaceSqm: p.surfaceSqm,
        furnished: p.furnished,
        parking: p.parking,
        pool: p.pool,
        descriptionFr: p.description.fr,
        descriptionEn: p.description.en,
        amenities: JSON.stringify(p.amenities),
        images: JSON.stringify(p.images),
        lat: p.coordinates.lat,
        lng: p.coordinates.lng,
        available: p.available,
        reference: p.reference,
      },
    });
  }

  // Page content
  const contentSeeds = [
    {
      key: "hero.headline",
      valueFr: "Habiter Dakar, autrement.",
      valueEn: "Live Dakar, beautifully.",
    },
    {
      key: "hero.subhead",
      valueFr:
        "Une sélection irréprochable de villas, appartements et studios dans les quartiers les plus désirables de Dakar.",
      valueEn:
        "An impeccable selection of villas, apartments and studios in Dakar's most desirable neighborhoods.",
    },
    {
      key: "about.headline",
      valueFr: "Huit ans à raconter Dakar par ses espaces.",
      valueEn: "Eight years telling Dakar through its spaces.",
    },
    {
      key: "about.body",
      valueFr:
        "DaKar Rentals est né d'une conviction simple : les plus belles propriétés de Dakar méritent une agence à leur hauteur.",
      valueEn:
        "DaKar Rentals was born from a simple conviction: Dakar's finest properties deserve an agency that matches them.",
    },
    {
      key: "editorial.headline",
      valueFr: "La location n'est pas une transaction.",
      valueEn: "Renting is not a transaction.",
    },
    {
      key: "editorial.body",
      valueFr:
        "Chez DaKar Rentals, chaque bien est une histoire. Nous ne référençons que des propriétés qui nous inspirent — des espaces qui ont un caractère, une âme, et qui méritent d'être habités avec intention.",
      valueEn:
        "At DaKar Rentals, every property is a story. We only list properties that inspire us — spaces with character, a soul, and that deserve to be lived in with intention.",
    },
    {
      key: "hero.image",
      valueFr:
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
      valueEn:
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
    },
  ];

  for (const c of contentSeeds) {
    await prisma.pageContent.upsert({
      where: { key: c.key },
      update: {},
      create: c,
    });
  }

  // Testimonials
  const testimonialSeeds = [
    {
      quoteFr:
        "DaKar Rentals a trouvé notre villa aux Almadies en moins d'une semaine. Une équipe qui comprend vraiment ce que signifie vivre à Dakar.",
      quoteEn:
        "DaKar Rentals found our Almadies villa in less than a week. A team that truly understands what it means to live in Dakar.",
      author: "Sophie M.",
      roleFr: "Expatriée française, Almadies",
      roleEn: "French expat, Almadies",
      order: 0,
    },
    {
      quoteFr:
        "L'appartement qu'ils nous ont proposé à Mermoz correspondait exactement à ce que nous cherchions — et à un prix en dessous de notre budget.",
      quoteEn:
        "The apartment they found us in Mermoz matched exactly what we were looking for — and under budget.",
      author: "Kofi A.",
      roleFr: "Diplomate, Mermoz",
      roleEn: "Diplomat, Mermoz",
      order: 1,
    },
    {
      quoteFr:
        "Un niveau de service qu'on ne s'attendait pas à trouver à Dakar. Réactifs, honnêtes, et avec un vrai sens du détail.",
      quoteEn:
        "A level of service we didn't expect to find in Dakar. Responsive, honest, and with a genuine eye for detail.",
      author: "Aïssatou N.",
      roleFr: "Entrepreneuse, Point E",
      roleEn: "Entrepreneur, Point E",
      order: 2,
    },
  ];

  for (const t of testimonialSeeds) {
    const existing = await prisma.testimonial.findFirst({
      where: { author: t.author },
    });
    if (!existing) {
      await prisma.testimonial.create({ data: t });
    }
  }

  console.log("✓ Seed complete");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
