import { prisma } from "@/lib/db";
import NewLeaseForm from "@/components/admin/NewLeaseForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewLeasePage() {
  const [units, tenants] = await Promise.all([
    prisma.unit.findMany({
      where: { status: { in: ["vacant", "maintenance"] } },
      include: { property: { select: { titleFr: true, neighborhood: true } } },
      orderBy: [{ property: { titleFr: "asc" } }, { unitRef: "asc" }],
    }),
    prisma.user.findMany({
      where: { role: "tenant" },
      select: { id: true, name: true, phone: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/leases" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Retour aux baux
        </Link>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Nouveau bail</h1>
        <p className="text-gray-500 text-sm mt-1">Associez un locataire à une unité disponible.</p>
      </div>
      <NewLeaseForm units={units} tenants={tenants} />
    </div>
  );
}
