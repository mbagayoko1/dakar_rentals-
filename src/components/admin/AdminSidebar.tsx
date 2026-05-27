"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Building2, FileText, Users, LogOut,
  ExternalLink, Layout, ChevronDown, Home, MapPin, Info, Phone,
  Layers, Key, CreditCard, Wrench, BarChart2, BellRing,
} from "lucide-react";
import type { AdminPayload } from "@/lib/auth";

const pages = [
  { href: "/admin/pages/proprietes", label: "Propriétés", icon: Home   },
  { href: "/admin/pages/quartiers",  label: "Quartiers",  icon: MapPin  },
  { href: "/admin/pages/about",      label: "À propos",   icon: Info    },
  { href: "/admin/pages/contact",    label: "Contact",    icon: Phone   },
];

const nav = [
  { href: "/admin",           label: "Dashboard",   icon: LayoutDashboard, exact: true },
  { href: "/admin/units",     label: "Unités",      icon: Layers           },
  { href: "/admin/tenants",   label: "Locataires",  icon: Users            },
  { href: "/admin/leases",    label: "Baux",        icon: Key              },
  { href: "/admin/payments",  label: "Paiements",   icon: CreditCard       },
  { href: "/admin/maintenance", label: "Maintenance", icon: Wrench         },
  { href: "/admin/properties",label: "Annonces",    icon: Building2        },
  { href: "/admin/content",   label: "Home Content",icon: FileText         },
  { href: "/admin/profile",   label: "Profil",      icon: BarChart2        },
];

export default function AdminSidebar({ user }: { user: AdminPayload }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pagesOpen, setPagesOpen] = useState(pathname.startsWith("/admin/pages"));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#0a1e3f] flex flex-col z-40">
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="group flex items-center gap-2">
          <span className="font-[family-name:var(--font-fraunces)] text-xl text-[#f5f1ea] tracking-tight">
            DaKar<span className="text-[#c9a84c]">.</span>Admin
          </span>
          <ExternalLink className="w-3 h-3 text-white/30 group-hover:text-white/60 transition-colors" />
        </Link>
        <p className="text-white/40 text-xs mt-1">Property Management</p>
      </div>

      <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-[#c9a84c] text-[#0a1e3f] font-semibold"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}

        {/* Pages section */}
        <button
          onClick={() => setPagesOpen((o) => !o)}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
            pathname.startsWith("/admin/pages")
              ? "text-white"
              : "text-white/60 hover:text-white hover:bg-white/10"
          }`}
        >
          <Layout className="w-4 h-4 flex-shrink-0" />
          <span className="flex-1 text-left">Pages</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${pagesOpen ? "rotate-180" : ""}`} />
        </button>

        {pagesOpen && (
          <div className="ml-4 space-y-0.5 border-l border-white/10 pl-3">
            {pages.map((p) => {
              const active = pathname === p.href;
              const Icon = p.icon;
              return (
                <Link
                  key={p.href}
                  href={p.href}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? "bg-[#c9a84c] text-[#0a1e3f] font-semibold"
                      : "text-white/50 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  {p.label}
                </Link>
              );
            })}
          </div>
        )}

        {/* Cron trigger (dev helper) */}
        <div className="pt-2 border-t border-white/10 mt-2">
          <button
            onClick={async () => {
              await fetch("/api/cron/rent-due", { method: "POST", headers: { "x-cron-secret": "" } });
              alert("Cron rent-due exécuté");
            }}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            <BellRing className="w-3.5 h-3.5 flex-shrink-0" />
            Déclencher alertes loyer
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="px-4 py-2 mb-2">
          <p className="text-white text-sm font-medium truncate">{user.name}</p>
          <p className="text-white/40 text-xs truncate">{user.email}</p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-400/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
