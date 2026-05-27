import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import TenantPortal from "@/components/tenant/TenantPortal";

export const dynamic = "force-dynamic";

export default async function TenantDashboardPage({ params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;

  const raw = await prisma.user.findUnique({
    where: { id: tenantId, role: "tenant" },
    include: {
      leases: {
        where: { status: { in: ["confirmed", "checked_in", "deposit_pending"] } },
        take: 1,
        include: {
          unit: {
            include: { property: { select: { titleFr: true, titleEn: true, neighborhood: true } } },
          },
          payments: { orderBy: { createdAt: "desc" }, take: 12 },
        },
      },
      maintenanceReported: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!raw) notFound();

  const tenant = {
    id: raw.id,
    name: raw.name,
    phone: raw.phone,
    email: raw.email,
    preferredLang: raw.preferredLang ?? "fr",
  };

  const leaseRaw = raw.leases[0] ?? null;
  const activeLease = leaseRaw
    ? {
        id: leaseRaw.id,
        status: leaseRaw.status,
        leaseType: leaseRaw.leaseType,
        rentXof: leaseRaw.rentXof,
        cautionXof: leaseRaw.cautionXof,
        syndicXof: leaseRaw.syndicXof,
        nextDueDate: leaseRaw.nextDueDate?.toISOString() ?? null,
        startDate: leaseRaw.startDate.toISOString(),
        unit: {
          id: leaseRaw.unit.id,
          unitRef: leaseRaw.unit.unitRef,
          property: leaseRaw.unit.property,
        },
        payments: leaseRaw.payments.map((p) => ({
          id: p.id,
          status: p.status,
          paymentType: p.paymentType,
          amountXof: p.amountXof,
          provider: p.provider,
          confirmedAt: p.confirmedAt?.toISOString() ?? null,
          invoiceNumber: p.invoiceNumber,
          createdAt: p.createdAt.toISOString(),
        })),
      }
    : null;

  const maintenanceRequests = raw.maintenanceReported.map((r) => ({
    id: r.id,
    description: r.description,
    status: r.status,
    priority: r.priority,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <TenantPortal
      tenant={tenant}
      activeLease={activeLease}
      maintenanceRequests={maintenanceRequests}
    />
  );
}
