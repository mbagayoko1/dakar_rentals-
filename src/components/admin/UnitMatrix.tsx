"use client";

import { useState } from "react";
import { Building2, Plus, AlertTriangle, Wrench, CheckCircle, Circle, Clock, Calendar } from "lucide-react";
import Link from "next/link";

type Payment = { id: string; status: string; paymentType: string; amountXof: number; confirmedAt: Date | string | null } | null;
type Tenant = { id: string; name: string; phone: string | null } | null;
type Lease = {
  id: string; status: string; rentXof: number;
  nextDueDate: Date | string | null; tenant: Tenant;
  payments: Payment[];
} | null;
type Unit = {
  id: string; unitRef: string; status: string; baseRentXof: number;
  bedrooms: number; surfaceSqm: number | null;
  activeLease: Lease; lastPayment: Payment; daysOverdue: number;
};
type Property = {
  id: string; titleFr: string; neighborhood: string; city: string;
  units: Unit[];
};

const STATUS_META: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  vacant:      { label: "Vacant",      color: "text-green-700",  bg: "bg-green-50",  icon: <Circle className="w-3 h-3" /> },
  reserved:    { label: "Réservé",     color: "text-amber-700",  bg: "bg-amber-50",  icon: <Clock className="w-3 h-3" /> },
  occupied:    { label: "Occupé",      color: "text-blue-700",   bg: "bg-blue-50",   icon: <CheckCircle className="w-3 h-3" /> },
  maintenance: { label: "Maintenance", color: "text-gray-600",   bg: "bg-gray-100",  icon: <Wrench className="w-3 h-3" /> },
  dispute:     { label: "Litige",      color: "text-red-700",    bg: "bg-red-50",    icon: <AlertTriangle className="w-3 h-3" /> },
};

function formatXof(n: number) {
  return n.toLocaleString("fr-SN") + " FCFA";
}

function RentStatusChip({ lease, daysOverdue }: { lease: Lease; daysOverdue: number }) {
  if (!lease) return null;
  if (daysOverdue > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
        <AlertTriangle className="w-3 h-3" /> {daysOverdue}j retard
      </span>
    );
  }
  const lastPayment = lease.payments?.[0];
  if (lastPayment?.status === "confirmed") {
    return (
      <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
        <CheckCircle className="w-3 h-3" /> Payé
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
      <Clock className="w-3 h-3" /> En attente
    </span>
  );
}

async function updateUnitStatus(unitId: string, status: string) {
  await fetch(`/api/units/${unitId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  window.location.reload();
}

function UnitRow({ unit }: { unit: Unit }) {
  const [open, setOpen] = useState(false);
  const meta = STATUS_META[unit.status] ?? STATUS_META.vacant;

  return (
    <div className={`border border-gray-100 rounded-xl p-4 ${unit.daysOverdue > 14 ? "border-red-200 bg-red-50/30" : ""}`}>
      <div className="flex items-center gap-3 flex-wrap">
        {/* Status badge */}
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${meta.bg} ${meta.color}`}>
          {meta.icon} {meta.label}
        </span>

        {/* Unit ref */}
        <span className="font-mono text-sm font-semibold text-[#0a1e3f] w-20 shrink-0">{unit.unitRef}</span>

        {/* Tenant name */}
        <span className="text-sm text-gray-600 flex-1 min-w-32">
          {unit.activeLease?.tenant?.name ?? <span className="text-gray-300 italic">—</span>}
        </span>

        {/* Rent */}
        <span className="text-sm font-medium text-gray-700 w-32 text-right shrink-0">
          {formatXof(unit.activeLease?.rentXof ?? unit.baseRentXof)}
          <span className="text-xs text-gray-400">/mo</span>
        </span>

        {/* Rent status */}
        <div className="w-28 flex justify-center shrink-0">
          <RentStatusChip lease={unit.activeLease} daysOverdue={unit.daysOverdue} />
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-1 ml-auto shrink-0">
          {unit.activeLease && (
            <Link
              href={`/admin/leases/${unit.activeLease.id}`}
              className="text-xs text-blue-600 hover:underline px-2 py-1 rounded"
            >
              Bail
            </Link>
          )}
          {unit.status === "vacant" && (
            <Link
              href={`/admin/leases/new?unitId=${unit.id}`}
              className="text-xs bg-[#0a1e3f] text-white px-2 py-1 rounded hover:bg-[#0a1e3f]/80 transition-colors"
            >
              Louer
            </Link>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded"
          >
            ⋯
          </button>
        </div>
      </div>

      {/* Expanded quick-status actions */}
      {open && (
        <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2 flex-wrap">
          <span className="text-xs text-gray-400 mr-2">Changer statut :</span>
          {["vacant", "maintenance", "dispute"].map((s) => (
            <button
              key={s}
              onClick={() => updateUnitStatus(unit.id, s)}
              disabled={unit.status === s}
              className="text-xs border border-gray-200 px-2 py-1 rounded hover:bg-gray-50 disabled:opacity-40"
            >
              {STATUS_META[s].label}
            </button>
          ))}
          <Link
            href={`/admin/maintenance/new?unitId=${unit.id}`}
            className="text-xs border border-gray-200 px-2 py-1 rounded hover:bg-gray-50"
          >
            <Wrench className="w-3 h-3 inline mr-1" />Signaler
          </Link>
        </div>
      )}
    </div>
  );
}

export default function UnitMatrix({ properties }: { properties: Property[] }) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const allUnits = properties.flatMap((p) => p.units);
  const totals = {
    total:       allUnits.length,
    vacant:      allUnits.filter((u) => u.status === "vacant").length,
    occupied:    allUnits.filter((u) => u.status === "occupied").length,
    reserved:    allUnits.filter((u) => u.status === "reserved").length,
    maintenance: allUnits.filter((u) => u.status === "maintenance").length,
    dispute:     allUnits.filter((u) => u.status === "dispute").length,
  };

  return (
    <div className="space-y-6">
      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { key: "total",       label: "Total",       val: totals.total,       color: "text-gray-700" },
          { key: "occupied",    label: "Occupées",    val: totals.occupied,    color: "text-blue-700" },
          { key: "vacant",      label: "Vacantes",    val: totals.vacant,      color: "text-green-700" },
          { key: "reserved",    label: "Réservées",   val: totals.reserved,    color: "text-amber-700" },
          { key: "maintenance", label: "Maintenance", val: totals.maintenance, color: "text-gray-500" },
          { key: "dispute",     label: "Litiges",     val: totals.dispute,     color: "text-red-700" },
        ].map((k) => (
          <button
            key={k.key}
            onClick={() => setStatusFilter(k.key === statusFilter ? "all" : k.key)}
            className={`bg-white rounded-xl border p-4 text-left transition-colors ${
              statusFilter === k.key ? "border-[#0a1e3f]" : "border-gray-100 hover:border-gray-200"
            }`}
          >
            <div className={`text-2xl font-semibold ${k.color}`}>{k.val}</div>
            <div className="text-xs text-gray-400 mt-0.5">{k.label}</div>
          </button>
        ))}
      </div>

      {/* Search + add */}
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une unité, locataire…"
          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0a1e3f]"
        />
        <Link
          href="/admin/units/new"
          className="flex items-center gap-2 bg-[#0a1e3f] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors"
        >
          <Plus className="w-4 h-4" /> Ajouter
        </Link>
      </div>

      {/* Property groups */}
      {properties.map((property) => {
        const filtered = property.units.filter((u) => {
          const matchStatus = statusFilter === "all" || u.status === statusFilter;
          const matchSearch =
            !search ||
            u.unitRef.toLowerCase().includes(search.toLowerCase()) ||
            (u.activeLease?.tenant?.name ?? "").toLowerCase().includes(search.toLowerCase());
          return matchStatus && matchSearch;
        });
        if (filtered.length === 0) return null;

        return (
          <div key={property.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="font-semibold text-[#0a1e3f]">{property.titleFr}</span>
                  <span className="text-xs text-gray-400 ml-2">{property.neighborhood} · {property.city}</span>
                </div>
              </div>
              <span className="text-xs text-gray-400">{filtered.length} unité{filtered.length > 1 ? "s" : ""}</span>
            </div>
            <div className="p-4 space-y-3">
              {filtered.map((unit) => <UnitRow key={unit.id} unit={unit} />)}
            </div>
          </div>
        );
      })}

      {properties.every((p) => p.units.length === 0) && (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Building2 className="w-8 h-8 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Aucune unité. Commencez par ajouter une propriété.</p>
          <Link href="/admin/properties/new" className="mt-4 inline-block text-sm text-[#0a1e3f] underline">
            Ajouter une propriété
          </Link>
        </div>
      )}
    </div>
  );
}
