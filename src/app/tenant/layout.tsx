import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mon espace — DaKar Rentals",
  description: "Gérez votre location, payez votre loyer et suivez vos demandes.",
};

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-ivory)" }}>
      <header className="bg-[#0a1e3f] text-white px-6 py-4 flex items-center justify-between">
        <span className="font-[family-name:var(--font-fraunces)] text-lg tracking-tight">
          DaKar<span className="text-[#c9a84c]">.</span>Rentals
        </span>
        <span className="text-white/40 text-xs">Espace locataire</span>
      </header>
      <main className="max-w-lg mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
