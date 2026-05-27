import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Called daily by a cron job at 08:00 WAT
// Secure with CRON_SECRET header
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret");
  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeLeases = await prisma.lease.findMany({
    where: { leaseType: "long_term", status: "checked_in" },
    include: {
      tenant: true,
      unit: { include: { property: { select: { titleFr: true } } } },
    },
  });

  const results: { leaseId: string; trigger: string; channels: string[] }[] = [];

  for (const lease of activeLeases) {
    if (!lease.nextDueDate) continue;

    const dueDate = new Date(lease.nextDueDate);
    dueDate.setHours(0, 0, 0, 0);
    const diffMs = dueDate.getTime() - today.getTime();
    const daysUntilDue = Math.round(diffMs / 86400000);
    const daysOverdue = -daysUntilDue;

    // Check if rent already paid for this period
    const billingPeriod = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}-01`;
    const paid = await prisma.payment.findFirst({
      where: { leaseId: lease.id, billingPeriod, paymentType: "rent", status: "confirmed" },
    });
    if (paid) continue;

    let trigger: string | null = null;
    let escalate = false;

    if (daysUntilDue === 5)      trigger = "rent_due_5d";
    else if (daysUntilDue === 0) trigger = "rent_due_today";
    else if (daysOverdue === 5)  trigger = "rent_overdue_5d";
    else if (daysOverdue === 10) trigger = "rent_overdue_10d";
    else if (daysOverdue === 15) { trigger = "rent_overdue_15d"; escalate = true; }

    if (!trigger) continue;

    // Escalate to dispute at 15 days overdue
    if (escalate) {
      await prisma.lease.update({ where: { id: lease.id }, data: { status: "disputed" } });
      await prisma.unit.update({ where: { id: lease.unitId }, data: { status: "dispute" } });
    }

    const recipient = lease.tenant.phone ?? lease.tenant.email ?? "";
    const channels = ["whatsapp", "sms"];

    // Log notifications (in production: deliver via WhatsApp Business API + SMS aggregator)
    for (const channel of channels) {
      await prisma.notification.create({
        data: {
          userId: lease.tenantId,
          leaseId: lease.id,
          trigger,
          channel,
          recipient,
          renderedBody: buildMessage(trigger, lease, channel),
          sentAt: new Date(),
        },
      });
    }

    results.push({ leaseId: lease.id, trigger, channels });
  }

  return NextResponse.json({ processed: results.length, results });
}

function buildMessage(
  trigger: string,
  lease: { tenant: { name: string }; rentXof: number; nextDueDate: Date | null; unit: { unitRef: string; property: { titleFr: string } } },
  channel: string,
): string {
  const amount = `${lease.rentXof.toLocaleString("fr-SN")} FCFA`;
  const due = lease.nextDueDate ? new Date(lease.nextDueDate).toLocaleDateString("fr-SN") : "-";
  const payLink = `https://dakar-rentals.com/payer/${lease.unit.unitRef}`;

  const messages: Record<string, Record<string, string>> = {
    rent_due_5d: {
      whatsapp: `Bonjour ${lease.tenant.name}, votre loyer de ${amount} est dû dans 5 jours (le ${due}). Payez maintenant : ${payLink}`,
      sms: `Loyer ${amount} dû le ${due}. Payez: ${payLink}`,
    },
    rent_due_today: {
      whatsapp: `Bonjour ${lease.tenant.name}, votre loyer de ${amount} est dû aujourd'hui. Payez maintenant : ${payLink}`,
      sms: `Loyer ${amount} dû aujourd'hui. Payez: ${payLink}`,
    },
    rent_overdue_5d: {
      whatsapp: `⚠ ${lease.tenant.name}, votre loyer de ${amount} est en retard de 5 jours. Réglez immédiatement : ${payLink}`,
      sms: `RETARD 5j: Loyer ${amount}. Payez: ${payLink}`,
    },
    rent_overdue_10d: {
      whatsapp: `⚠ URGENT ${lease.tenant.name}, votre loyer de ${amount} est en retard de 10 jours. Contactez votre gestionnaire ou payez : ${payLink}`,
      sms: `URGENT RETARD 10j: Loyer ${amount}. Payez: ${payLink}`,
    },
    rent_overdue_15d: {
      whatsapp: `🚨 ${lease.tenant.name}, votre loyer de ${amount} est en retard de 15 jours. Une procédure d'expulsion peut être engagée. Payez maintenant : ${payLink}`,
      sms: `LITIGE 15j: Loyer ${amount}. Payez immédiatement: ${payLink}`,
    },
  };

  return messages[trigger]?.[channel] ?? `Reminder: ${amount} due.`;
}
