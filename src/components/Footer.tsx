"use client";

import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useLang } from "@/context/LanguageContext";
import { Globe, X, Link2, Mail } from "lucide-react";

const navLinks = [
  { href: "/", fr: "Accueil", en: "Home" },
  { href: "/proprietes", fr: "Propriétés", en: "Properties" },
  { href: "/quartiers", fr: "Quartiers", en: "Neighborhoods" },
  { href: "/a-propos", fr: "À propos", en: "About" },
  { href: "/contact", fr: "Contact", en: "Contact" },
  { href: "/espace-locataire", fr: "Espace locataire", en: "Tenant portal" },
];

const neighborhoods = [
  "Almadies",
  "Ngor",
  "Mermoz",
  "Plateau",
  "Mamelles",
  "Point E",
  "Saly",
  "Somone",
];

export default function Footer() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <footer
      style={{ backgroundColor: "var(--color-blue-ink)" }}
      className="relative overflow-hidden"
    >
      {/* Giant tagline */}
      <div ref={ref} className="overflow-hidden border-b border-white/10">
        <motion.div
          className="container-site py-20"
          initial={{ y: 80, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : {}}
          transition={{ duration: 1, ease: [0.65, 0.05, 0.36, 1] }}
        >
          <p
            className="font-display text-5xl md:text-7xl lg:text-8xl"
            style={{
              fontFamily: "var(--font-fraunces), serif",
              color: "var(--color-ivory)",
              fontWeight: 300,
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            {t(
              "L'immobilier dakarois\nréinventé.",
              "Dakar real estate,\nreimagined."
            )
              .split("\n")
              .map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
          </p>
        </motion.div>
      </div>

      {/* Main footer */}
      <div className="container-site py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/">
              <span
                className="font-display text-2xl block mb-4"
                style={{
                  fontFamily: "var(--font-fraunces)",
                  color: "var(--color-ivory)",
                  fontWeight: 400,
                }}
              >
                DaKar Rentals
              </span>
            </Link>
            <p
              className="text-sm leading-relaxed max-w-[220px]"
              style={{ color: "rgba(245, 241, 234, 0.6)" }}
            >
              {t(
                "L'agence de référence pour la location de prestige à Dakar et sur la Petite Côte.",
                "The reference agency for luxury rentals in Dakar and along the Petite Côte."
              )}
            </p>
            <div className="flex gap-4 mt-6">
              {[
                { icon: Globe, label: "Site" },
                { icon: X, label: "X / Twitter" },
                { icon: Link2, label: "LinkedIn" },
                { icon: Mail, label: "Email" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="transition-opacity hover:opacity-60"
                  style={{ color: "rgba(245, 241, 234, 0.6)" }}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3
              className="text-xs tracking-[0.2em] uppercase mb-6"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-soft)",
              }}
            >
              {t("Navigation", "Navigation")}
            </h3>
            <ul className="space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm transition-opacity hover:opacity-60"
                    style={{ color: "rgba(245, 241, 234, 0.8)" }}
                  >
                    {t(link.fr, link.en)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quartiers */}
          <div>
            <h3
              className="text-xs tracking-[0.2em] uppercase mb-6"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-soft)",
              }}
            >
              {t("Quartiers", "Neighborhoods")}
            </h3>
            <ul className="space-y-3">
              {neighborhoods.map((n) => (
                <li key={n}>
                  <Link
                    href={`/quartiers/${n.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                    className="text-sm transition-opacity hover:opacity-60"
                    style={{ color: "rgba(245, 241, 234, 0.8)" }}
                  >
                    {n}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h3
              className="text-xs tracking-[0.2em] uppercase mb-6"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-soft)",
              }}
            >
              {t("Contact", "Contact")}
            </h3>
            <address className="not-italic space-y-2 text-sm" style={{ color: "rgba(245, 241, 234, 0.8)" }}>
              <p>+221 33 867 00 00</p>
              <p>contact@dakar-rentals.com</p>
              <p>Almadies, Dakar, Sénégal</p>
            </address>

            <div className="mt-8">
              <p
                className="text-xs mb-3"
                style={{ color: "rgba(245, 241, 234, 0.5)" }}
              >
                {t("Newsletter — nos biens exclusifs", "Newsletter — our exclusive listings")}
              </p>
              <div className="flex">
                <input
                  type="email"
                  placeholder={t("votre@email.com", "your@email.com")}
                  className="flex-1 px-4 py-2.5 text-sm bg-white/10 border border-white/20 text-ivory placeholder:text-white/30 focus:outline-none focus:border-white/40"
                  style={{
                    color: "var(--color-ivory)",
                    fontFamily: "var(--font-inter)",
                    borderRadius: "2px 0 0 2px",
                  }}
                />
                <button
                  className="px-4 py-2.5 text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: "var(--color-brown-soft)",
                    color: "var(--color-brown-deep)",
                    fontFamily: "var(--font-mono)",
                    borderRadius: "0 2px 2px 0",
                  }}
                >
                  {t("OK", "OK")}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Legal */}
        <div
          className="mt-16 pt-8 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ borderColor: "rgba(245, 241, 234, 0.1)" }}
        >
          <p
            className="text-xs"
            style={{
              fontFamily: "var(--font-mono)",
              color: "rgba(245, 241, 234, 0.35)",
              letterSpacing: "0.05em",
            }}
          >
            © 2024 DAKAR RENTALS — TOUS DROITS RÉSERVÉS
          </p>
          <div className="flex gap-6 flex-wrap items-center">
            {["Mentions légales", "Politique de confidentialité", "CGU"].map(
              (item) => (
                <a
                  key={item}
                  href="#"
                  className="text-xs transition-opacity hover:opacity-70"
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "rgba(245, 241, 234, 0.35)",
                    letterSpacing: "0.05em",
                  }}
                >
                  {item}
                </a>
              )
            )}
            <a
              href="/admin/login"
              className="text-xs transition-opacity hover:opacity-60"
              style={{
                fontFamily: "var(--font-mono)",
                color: "rgba(245, 241, 234, 0.2)",
                letterSpacing: "0.05em",
              }}
            >
              Administration
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
