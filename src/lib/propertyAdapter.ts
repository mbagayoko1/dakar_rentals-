import type { Property as PublicProperty } from "@/data/properties";

type DbProperty = {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  type: string;
  neighborhood: string;
  city: string;
  priceMonthly: number;
  bedrooms: number;
  bathrooms: number;
  surfaceSqm: number;
  furnished: boolean;
  parking: boolean;
  pool: boolean;
  descriptionFr: string;
  descriptionEn: string;
  amenities: string;
  images: string;
  lat: number;
  lng: number;
  available: boolean;
  reference: string;
};

export function dbPropertyToPublic(p: DbProperty): PublicProperty {
  return {
    id: p.id,
    slug: p.slug,
    title: { fr: p.titleFr, en: p.titleEn },
    type: p.type as PublicProperty["type"],
    neighborhood: p.neighborhood,
    city: p.city as PublicProperty["city"],
    priceMonthly: p.priceMonthly,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    surfaceSqm: p.surfaceSqm,
    furnished: p.furnished,
    parking: p.parking,
    pool: p.pool,
    description: { fr: p.descriptionFr, en: p.descriptionEn },
    amenities: safeParseArray(p.amenities),
    images: safeParseArray(p.images),
    coordinates: { lat: p.lat, lng: p.lng },
    available: p.available,
    reference: p.reference,
  };
}

function safeParseArray(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
