"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Building2, FileText, Users, LogOut, ExternalLink } from "lucide-react";
import type { AdminPayload } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/properties", label: "Properties", icon: Building2 },
  { href: "/admin/content", label: "Page Content", icon: FileText },
  { href: "/admin/profile", label: "Profile", icon: Users },
];

export default function AdminSidebar({ user }: { user: AdminPayload }) {
  const pathname = usePathname();
  const router = useRouter();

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
        <p className="text-white/40 text-xs mt-1">Content Management</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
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
          Sign out
        </button>
      </div>
    </aside>
  );
}
