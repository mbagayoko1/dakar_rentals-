import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import PropertyForm from "@/components/admin/PropertyForm";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type Props = { params: Promise<{ id: string }> };

export default async function EditPropertyPage({ params }: Props) {
  const { id } = await params;
  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) notFound();

  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/properties" className="flex items-center gap-1 text-sm text-gray-400 hover:text-[#0a1e3f] mb-3 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          Back to properties
        </Link>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">{property.titleFr}</h1>
        <p className="text-gray-500 text-sm mt-1">Edit listing details, pricing, and media.</p>
      </div>
      <PropertyForm
        initial={{
          ...property,
          priceMonthly: property.priceMonthly,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          surfaceSqm: property.surfaceSqm,
          lat: property.lat,
          lng: property.lng,
        }}
      />
    </div>
  );
}
