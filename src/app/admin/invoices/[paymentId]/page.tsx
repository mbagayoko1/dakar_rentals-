import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";

function fmt(n: number) { return n.toLocaleString("fr-SN") + " FCFA"; }

const PROVIDER_LABELS: Record<string, string> = {
  wave: "Wave Sénégal",
  orange_money: "Orange Money",
  visa_mastercard: "Carte Visa/Mastercard",
  bank_transfer: "Virement bancaire",
  cash: "Espèces",
};

const TYPE_LABELS: Record<string, string> = {
  rent: "Loyer mensuel",
  caution: "Caution / Dépôt de garantie",
  agency_fee: "Frais d'agence",
  syndic: "Charges de syndic",
  other: "Autre",
};

export default async function InvoicePage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;

  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status !== "confirmed") notFound();

  const lease = await prisma.lease.findUnique({
    where: { id: payment.leaseId },
    include: {
      unit: { include: { property: { select: { titleFr: true, neighborhood: true, city: true } } } },
      tenant: { select: { name: true, phone: true, email: true, idType: true, idNumber: true } },
    },
  });
  if (!lease) notFound();

  const { unit, tenant } = lease;
  const invoiceDate = payment.confirmedAt ?? payment.createdAt;
  const invoiceNum = payment.invoiceNumber ?? `INV-${payment.id.slice(-8).toUpperCase()}`;

  // Fee breakdown
  const feeNote = payment.gatewayFeeXof > 0
    ? payment.feeAbsorbedBy === "tenant"
      ? `Frais de transaction (${PROVIDER_LABELS[payment.provider] ?? payment.provider}) inclus et à la charge du locataire.`
      : `Frais de transaction (${PROVIDER_LABELS[payment.provider] ?? payment.provider}) absorbés par le bailleur.`
    : null;

  const lineItems = [
    { label: TYPE_LABELS[payment.paymentType] ?? payment.paymentType, amount: payment.amountXof - payment.gatewayFeeXof },
    ...(payment.gatewayFeeXof > 0 ? [{ label: `Frais ${PROVIDER_LABELS[payment.provider] ?? payment.provider} (${payment.feeAbsorbedBy === "tenant" ? "à la charge du locataire" : "bailleur"})`, amount: payment.gatewayFeeXof }] : []),
  ];

  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <title>Facture {invoiceNum}</title>
        <style>{`
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 13px; color: #1a1a1a; background: #f5f5f5; }
          .page { background: white; max-width: 794px; margin: 32px auto; padding: 56px; box-shadow: 0 2px 24px rgba(0,0,0,0.08); }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 48px; }
          .brand-name { font-size: 22px; font-weight: 700; color: #0a1e3f; letter-spacing: -0.5px; }
          .brand-dot { color: #c9a84c; }
          .brand-meta { font-size: 11px; color: #888; margin-top: 4px; line-height: 1.6; }
          .invoice-meta { text-align: right; }
          .invoice-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #888; margin-bottom: 6px; }
          .invoice-num { font-size: 20px; font-weight: 700; color: #0a1e3f; }
          .invoice-date { font-size: 12px; color: #555; margin-top: 4px; }
          .status-badge { display: inline-block; background: #d1fae5; color: #065f46; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; margin-top: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
          .divider { border: none; border-top: 1px solid #e5e7eb; margin: 32px 0; }
          .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 40px; }
          .party-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; color: #999; margin-bottom: 10px; }
          .party-name { font-size: 15px; font-weight: 700; color: #0a1e3f; margin-bottom: 4px; }
          .party-detail { font-size: 12px; color: #555; line-height: 1.7; }
          .party-legal { font-size: 11px; color: #888; margin-top: 6px; font-style: italic; }
          .table-section { margin-bottom: 32px; }
          .table-header { display: grid; grid-template-columns: 1fr auto; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: #999; padding: 0 0 8px; border-bottom: 1px solid #e5e7eb; margin-bottom: 4px; }
          .table-row { display: grid; grid-template-columns: 1fr auto; padding: 10px 0; border-bottom: 1px solid #f3f4f6; align-items: center; }
          .table-row:last-child { border-bottom: none; }
          .item-label { font-size: 13px; color: #374151; }
          .item-period { font-size: 11px; color: #9ca3af; margin-top: 2px; }
          .item-amount { font-size: 14px; font-weight: 600; color: #0a1e3f; text-align: right; white-space: nowrap; }
          .total-row { display: flex; justify-content: space-between; align-items: center; background: #0a1e3f; color: white; padding: 16px 20px; border-radius: 8px; margin-top: 16px; }
          .total-label { font-size: 13px; font-weight: 600; letter-spacing: 0.02em; }
          .total-amount { font-size: 20px; font-weight: 700; }
          .total-eur { font-size: 12px; opacity: 0.6; margin-top: 2px; text-align: right; }
          .fee-note { background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 10px 14px; font-size: 11px; color: #78350f; margin-top: 12px; line-height: 1.5; }
          .property-section { background: #f9fafb; border-radius: 8px; padding: 16px 20px; margin-bottom: 32px; }
          .property-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: #999; margin-bottom: 8px; }
          .property-name { font-size: 14px; font-weight: 600; color: #0a1e3f; }
          .property-detail { font-size: 12px; color: #6b7280; margin-top: 2px; }
          .compliance { border-top: 1px solid #e5e7eb; padding-top: 24px; margin-top: 32px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
          .compliance-item { font-size: 11px; color: #9ca3af; line-height: 1.6; }
          .compliance-key { font-weight: 600; color: #6b7280; display: block; }
          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #9ca3af; line-height: 1.8; }
          .print-btn { position: fixed; bottom: 32px; right: 32px; background: #0a1e3f; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 16px rgba(0,0,0,0.2); }
          @media print {
            body { background: white; }
            .page { box-shadow: none; margin: 0; max-width: 100%; padding: 32px; }
            .print-btn { display: none !important; }
          }
        `}</style>
      </head>
      <body>
        <div className="page">
          {/* Header */}
          <div className="header">
            <div>
              <div className="brand-name">DaKar<span className="brand-dot">.</span>Rentals</div>
              <div className="brand-meta">
                Almadies, Dakar, Sénégal<br />
                +221 33 867 00 00 · contact@dakar-rentals.com<br />
                NINEA : 00000000 · R.C.C.M : SN-DKR-2024-B-XXXXX
              </div>
            </div>
            <div className="invoice-meta">
              <div className="invoice-label">Reçu de paiement</div>
              <div className="invoice-num">{invoiceNum}</div>
              <div className="invoice-date">
                {new Date(invoiceDate).toLocaleDateString("fr-SN", { day: "numeric", month: "long", year: "numeric" })}
              </div>
              <div className="status-badge">✓ Payé</div>
            </div>
          </div>

          <hr className="divider" />

          {/* Parties */}
          <div className="parties">
            <div>
              <div className="party-label">Bailleur / Agence</div>
              <div className="party-name">DaKar Rentals</div>
              <div className="party-detail">
                Almadies, Dakar, Sénégal<br />
                +221 33 867 00 00
              </div>
              <div className="party-legal">NINEA : 00000000 · R.C.C.M : SN-DKR-2024-B-XXXXX</div>
            </div>
            <div>
              <div className="party-label">Locataire</div>
              <div className="party-name">{tenant.name}</div>
              <div className="party-detail">
                {tenant.phone && <>{tenant.phone}<br /></>}
                {tenant.email && <>{tenant.email}<br /></>}
                {tenant.idType && tenant.idNumber && <>{tenant.idType.toUpperCase()} : {tenant.idNumber}</>}
              </div>
            </div>
          </div>

          {/* Property */}
          <div className="property-section">
            <div className="property-label">Bien concerné</div>
            <div className="property-name">{unit.property.titleFr} — Unité {unit.unitRef}</div>
            <div className="property-detail">
              {unit.property.neighborhood}, {unit.property.city}
              {payment.billingPeriod && (
                <> · Période : <strong>{new Date(payment.billingPeriod + "T00:00:00").toLocaleDateString("fr-SN", { month: "long", year: "numeric" })}</strong></>
              )}
            </div>
          </div>

          {/* Line items */}
          <div className="table-section">
            <div className="table-header">
              <span>Description</span>
              <span>Montant</span>
            </div>
            {lineItems.map((item, i) => (
              <div key={i} className="table-row">
                <div>
                  <div className="item-label">{item.label}</div>
                  {i === 0 && payment.billingPeriod && (
                    <div className="item-period">
                      Période : {new Date(payment.billingPeriod + "T00:00:00").toLocaleDateString("fr-SN", { month: "long", year: "numeric" })}
                    </div>
                  )}
                </div>
                <div className="item-amount">{fmt(item.amount)}</div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="total-row">
            <div className="total-label">TOTAL PAYÉ</div>
            <div>
              <div className="total-amount">{fmt(payment.amountXof)}</div>
              <div className="total-eur">≈ {(payment.amountXof * 0.001525).toFixed(0)} € (indicatif)</div>
            </div>
          </div>

          {/* Fee note */}
          {feeNote && <div className="fee-note">⚠ {feeNote}</div>}

          {/* Compliance */}
          <div className="compliance">
            <div className="compliance-item">
              <span className="compliance-key">Mode de paiement</span>
              {PROVIDER_LABELS[payment.provider] ?? payment.provider}
              {payment.providerTxId && <><br /><span style={{ fontFamily: "monospace", fontSize: 10 }}>{payment.providerTxId}</span></>}
            </div>
            <div className="compliance-item">
              <span className="compliance-key">Date de confirmation</span>
              {new Date(invoiceDate).toLocaleDateString("fr-SN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" } as Intl.DateTimeFormatOptions)}
            </div>
            <div className="compliance-item">
              <span className="compliance-key">Référence bail</span>
              {lease.id.slice(-10).toUpperCase()}
            </div>
          </div>

          <div className="footer">
            Ce reçu est un document officiel de DaKar Rentals. Conservez-le pour tout recours.<br />
            DaKar Rentals — NINEA 00000000 — R.C.C.M SN-DKR-2024-B-XXXXX — Almadies, Dakar, Sénégal
          </div>
        </div>

        <PrintButton />
      </body>
    </html>
  );
}
