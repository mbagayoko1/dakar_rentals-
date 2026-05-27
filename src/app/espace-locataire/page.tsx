import type { Metadata } from "next";
import TenantLoginClient from "./TenantLoginClient";

export const metadata: Metadata = {
  title: "Espace locataire",
  description: "Accédez à votre espace personnel DaKar Rentals.",
};

export default function TenantLoginPage() {
  return <TenantLoginClient />;
}
