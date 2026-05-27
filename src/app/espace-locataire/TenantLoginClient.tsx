"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, KeyRound } from "lucide-react";
import { useLang } from "@/context/LanguageContext";

export default function TenantLoginClient() {
  const { t } = useLang();
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/tenant-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? t("Erreur de connexion", "Login error"));
      } else {
        router.push(`/tenant/${data.tenantId}`);
      }
    } catch {
      setError(t("Erreur réseau. Réessayez.", "Network error. Please retry."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      {/* Top padding for fixed header */}
      <div className="flex-1 flex items-center justify-center px-4 pt-24 pb-16">
        <div className="w-full max-w-md">
          {/* Eyebrow */}
          <p
            className="text-xs tracking-[0.25em] uppercase mb-4"
            style={{
              fontFamily: "var(--font-mono)",
              color: "var(--color-brown-warm)",
            }}
          >
            {t("Espace locataire", "Tenant portal")}
          </p>

          {/* Heading */}
          <h1
            className="text-4xl sm:text-5xl mb-3 leading-tight"
            style={{
              fontFamily: "var(--font-fraunces), serif",
              color: "var(--color-blue-ink)",
              fontWeight: 300,
              letterSpacing: "-0.02em",
            }}
          >
            {t("Mon espace\npersonnel.", "My personal\nspace.")}
          </h1>

          <p
            className="text-sm leading-relaxed mb-10"
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              color: "var(--color-brown-warm)",
            }}
          >
            {t(
              "Gérez votre location, payez votre loyer et suivez vos demandes en un clic.",
              "Manage your rental, pay your rent and track your requests in one click."
            )}
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                className="block text-xs tracking-[0.15em] uppercase mb-2"
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--color-brown-deep)",
                  opacity: 0.6,
                }}
              >
                {t("Email ou téléphone", "Email or phone")}
              </label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
                autoComplete="username"
                placeholder={t("+221 77 000 00 00", "+221 77 000 00 00")}
                className="w-full px-4 py-3.5 text-sm border focus:outline-none transition-colors"
                style={{
                  backgroundColor: "var(--color-white-pure)",
                  border: "1px solid var(--color-bone)",
                  borderRadius: "2px",
                  fontFamily: "var(--font-inter)",
                  color: "var(--color-brown-deep)",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--color-blue-ink)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--color-bone)")
                }
              />
            </div>

            <div>
              <label
                className="block text-xs tracking-[0.15em] uppercase mb-2"
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--color-brown-deep)",
                  opacity: 0.6,
                }}
              >
                {t("Mot de passe", "Password")}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full px-4 py-3.5 text-sm border focus:outline-none transition-colors"
                style={{
                  backgroundColor: "var(--color-white-pure)",
                  border: "1px solid var(--color-bone)",
                  borderRadius: "2px",
                  fontFamily: "var(--font-inter)",
                  color: "var(--color-brown-deep)",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--color-blue-ink)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--color-bone)")
                }
              />
            </div>

            {error && (
              <p
                className="text-xs px-4 py-3 border"
                style={{
                  fontFamily: "var(--font-inter)",
                  color: "#b91c1c",
                  backgroundColor: "#fef2f2",
                  borderColor: "#fecaca",
                  borderRadius: "2px",
                }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-4 text-sm font-medium transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{
                backgroundColor: "var(--color-blue-ink)",
                color: "var(--color-ivory)",
                fontFamily: "var(--font-inter)",
                fontWeight: 500,
                letterSpacing: "0.02em",
                borderRadius: "2px",
              }}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              {t(
                loading ? "Connexion…" : "Accéder à mon espace",
                loading ? "Signing in…" : "Access my space"
              )}
              {!loading && <ArrowRight className="w-4 h-4 ml-auto" />}
            </button>
          </form>

          {/* Help */}
          <div
            className="mt-8 pt-8 border-t"
            style={{ borderColor: "var(--color-bone)" }}
          >
            <p
              className="text-xs leading-relaxed"
              style={{
                fontFamily: "var(--font-inter)",
                color: "var(--color-brown-warm)",
              }}
            >
              {t(
                "Vous n'avez pas encore d'accès ? Votre gestionnaire vous a envoyé un mot de passe temporaire lors de votre entrée dans les lieux.",
                "Don't have access yet? Your property manager sent you a temporary password when you moved in."
              )}
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-1 text-xs mt-3 transition-opacity hover:opacity-60"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-blue-ink)",
                letterSpacing: "0.05em",
              }}
            >
              {t("Contacter le support →", "Contact support →")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
