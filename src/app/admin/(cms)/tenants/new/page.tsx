import NewTenantForm from "@/components/admin/NewTenantForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewTenantPage() {
  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/tenants" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Retour aux locataires
        </Link>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0a1e3f]">Nouveau locataire</h1>
        <p className="text-gray-500 text-sm mt-1">Créez un compte locataire. Un mot de passe temporaire sera généré automatiquement.</p>
      </div>
      <NewTenantForm />
    </div>
  );
}
