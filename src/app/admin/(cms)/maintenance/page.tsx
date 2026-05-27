import { prisma } from "@/lib/db";
import Link from "next/link";
import { Wrench, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

const PRIORITY_META: Record<string, { label: string; cls: string }> = {
  low:    { label: "Faible",  cls: "bg-gray-100 text-gray-500"  },
  normal: { label: "Normal",  cls: "bg-blue-50 text-blue-600"   },
  urgent: { label: "Urgent",  cls: "bg-red-100 text-red-700"    },
};
const STATUS_META: Record<string, { label: string; cls: string }> = {
  open:        { label: "Ouvert",        cls: "bg-amber-50 text-amber-700"  },
  in_progress: { label: "En cours",      cls: "bg-blue-50 text-blue-700"    },
  resolved:    { label: "Résolu",        cls: "bg-green-50 text-green-700"  },
  closed:      { label: "Fermé",         cls: "bg-gray-100 text-gray-400"   },
};

export default async function AdminMaintenancePage() {
  const requests = await prisma.maintenanceRequest.findMany({
    include: {
      unit: { include: { property: { select: { titleFr: true, neighborhood: true } } } },
      reportedBy: { select: { name: true } },
      assignedTo: { select: { name: true } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const open   = requests.filter((r) => r.status === "open").length;
  const urgent = requests.filter((r) => r.priority === "urgent" && r.status !== "closed").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Maintenance</h1>
          <p className="text-gray-500 text-sm mt-1">
            {open} ouverte{open !== 1 ? "s" : ""}
            {urgent > 0 && <span className="text-red-600 font-medium ml-2">· {urgent} urgente{urgent !== 1 ? "s" : ""}</span>}
          </p>
        </div>
        <Link
          href="/admin/maintenance/new"
          className="flex items-center gap-2 bg-[#0a1e3f] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#0a1e3f]/80 transition-colors"
        >
          <Wrench className="w-4 h-4" /> Nouveau ticket
        </Link>
      </div>

      <div className="space-y-3">
        {requests.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400 text-sm">
            Aucun ticket de maintenance.
          </div>
        )}
        {requests.map((r) => {
          const pm = PRIORITY_META[r.priority] ?? PRIORITY_META.normal;
          const sm = STATUS_META[r.status]   ?? STATUS_META.open;
          return (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-5 flex gap-4">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                {r.priority === "urgent"
                  ? <AlertTriangle className="w-4 h-4 text-red-500" />
                  : <Wrench className="w-4 h-4 text-gray-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className="font-medium text-sm text-[#0a1e3f]">{r.description.slice(0, 80)}{r.description.length > 80 ? "…" : ""}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {r.unit.unitRef} · {r.unit.property.titleFr} · {r.unit.property.neighborhood}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${pm.cls}`}>{pm.label}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sm.cls}`}>{sm.label}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  <span>Signalé par {r.reportedBy.name}</span>
                  {r.assignedTo && <span>Assigné à {r.assignedTo.name}</span>}
                  {r.category && <span className="capitalize">{r.category}</span>}
                  <span>{new Date(r.createdAt).toLocaleDateString("fr-SN")}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
