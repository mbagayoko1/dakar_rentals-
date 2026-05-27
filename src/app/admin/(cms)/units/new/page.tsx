import { prisma } from "@/lib/db";
import NewUnitForm from "@/components/admin/NewUnitForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewUnitPage() {
  const properties = await prisma.property.findMany({
    orderBy: { titleFr: "asc" },
    select: { id: true, titleFr: true, neighborhood: true },
  });

  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/units" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Retour aux unités
        </Link>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Nouvelle unité</h1>
        <p className="text-gray-500 text-sm mt-1">Ajoutez une unité locative à une propriété existante.</p>
      </div>
      <NewUnitForm properties={properties} />
    </div>
  );
}
