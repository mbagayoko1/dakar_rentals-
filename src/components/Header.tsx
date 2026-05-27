"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Menu, X, User, ShieldCheck } from "lucide-react";
import LanguageToggle from "./LanguageToggle";
import { useLang } from "@/context/LanguageContext";
import { useFavorites } from "@/context/FavoritesContext";

const navLinks = [
  { href: "/proprietes", fr: "Propriétés", en: "Properties" },
  { href: "/quartiers", fr: "Quartiers", en: "Neighborhoods" },
  { href: "/a-propos", fr: "À propos", en: "About" },
  { href: "/contact", fr: "Contact", en: "Contact" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLang();
  const { favorites } = useFavorites();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 right-0 z-[100]"
        animate={{
          backgroundColor: scrolled ? "#f5f1ea" : "transparent",
          borderBottomColor: scrolled
            ? "var(--color-bone)"
            : "transparent",
          borderBottomWidth: "1px",
          borderBottomStyle: "solid",
        }}
        transition={{ duration: 0.5, ease: [0.65, 0.05, 0.36, 1] }}
      >
        <div className="container-site">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="group">
              <span
                className="font-display text-xl tracking-[-0.02em] transition-opacity group-hover:opacity-70"
                style={{
                  fontFamily: "var(--font-fraunces), serif",
                  color: "var(--color-blue-ink)",
                  fontWeight: 400,
                }}
              >
                DaKar Rentals
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-10" aria-label="Navigation principale">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm transition-all duration-300 hover:opacity-60 relative group"
                  style={{
                    fontFamily: "var(--font-inter), sans-serif",
                    color: "var(--color-brown-deep)",
                    fontWeight: 400,
                    letterSpacing: "0.01em",
                  }}
                >
                  {t(link.fr, link.en)}
                  <span
                    className="absolute -bottom-0.5 left-0 h-px w-0 group-hover:w-full transition-all duration-300"
                    style={{ backgroundColor: "var(--color-brown-warm)" }}
                  />
                </Link>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-6">
              <LanguageToggle className="hidden lg:flex" />

              <Link
                href="/proprietes"
                className="relative hidden lg:flex items-center gap-2 group"
                aria-label="Favoris"
              >
                <Heart
                  size={16}
                  style={{ color: "var(--color-brown-warm)" }}
                  className="group-hover:scale-110 transition-transform duration-200"
                />
                {favorites.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px]"
                    style={{
                      backgroundColor: "var(--color-blue-ink)",
                      color: "var(--color-ivory)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {favorites.length}
                  </motion.span>
                )}
              </Link>

              <Link
                href="/espace-locataire"
                className="hidden lg:flex items-center gap-2 px-4 py-2.5 text-sm transition-all duration-300 hover:opacity-80 border"
                style={{
                  border: "1px solid var(--color-blue-ink)",
                  color: "var(--color-blue-ink)",
                  fontFamily: "var(--font-inter)",
                  fontWeight: 500,
                  fontSize: "0.8125rem",
                  borderRadius: "2px",
                  letterSpacing: "0.02em",
                }}
              >
                <User size={13} />
                {t("Mon Espace", "My Space")}
              </Link>

              <Link
                href="/admin/login"
                className="hidden lg:flex items-center gap-2 px-4 py-2.5 text-sm transition-all duration-300 hover:opacity-80"
                style={{
                  backgroundColor: "var(--color-brown-warm)",
                  color: "var(--color-ivory)",
                  fontFamily: "var(--font-inter)",
                  fontWeight: 500,
                  fontSize: "0.8125rem",
                  borderRadius: "2px",
                  letterSpacing: "0.02em",
                }}
              >
                <ShieldCheck size={13} />
                {t("Admin", "Admin")}
              </Link>

              <Link
                href="/proprietes"
                className="hidden lg:flex items-center px-5 py-2.5 text-sm transition-all duration-300 hover:opacity-80"
                style={{
                  backgroundColor: "var(--color-blue-ink)",
                  color: "var(--color-ivory)",
                  fontFamily: "var(--font-inter)",
                  fontWeight: 500,
                  fontSize: "0.8125rem",
                  borderRadius: "2px",
                  letterSpacing: "0.02em",
                }}
              >
                {t("Explorer", "Explore")}
              </Link>

              {/* Hamburger */}
              <button
                className="lg:hidden p-2"
                onClick={() => setMenuOpen(true)}
                aria-label="Ouvrir le menu"
              >
                <Menu size={20} style={{ color: "var(--color-brown-deep)" }} />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.65, 0.05, 0.36, 1] }}
            className="fixed inset-0 z-[200] flex flex-col"
            style={{ backgroundColor: "var(--color-ivory)" }}
          >
            <div className="container-site flex items-center justify-between h-20">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="font-display text-xl"
                style={{
                  fontFamily: "var(--font-fraunces)",
                  color: "var(--color-blue-ink)",
                }}
              >
                DaKar Rentals
              </Link>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Fermer le menu"
              >
                <X size={22} style={{ color: "var(--color-brown-deep)" }} />
              </button>
            </div>

            <nav className="flex-1 flex flex-col justify-center container-site gap-8">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: i * 0.07,
                    duration: 0.5,
                    ease: [0.65, 0.05, 0.36, 1],
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block font-display text-4xl sm:text-5xl"
                    style={{
                      fontFamily: "var(--font-fraunces)",
                      color: "var(--color-brown-deep)",
                      fontWeight: 300,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {t(link.fr, link.en)}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="container-site pb-12 flex items-center justify-between">
              <LanguageToggle />
              <div className="flex flex-col items-end gap-3">
                <Link
                  href="/espace-locataire"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 text-sm"
                  style={{ color: "var(--color-blue-ink)", fontFamily: "var(--font-inter)", fontWeight: 500 }}
                >
                  <User size={14} />
                  {t("Mon Espace locataire", "My Tenant Space")}
                </Link>
                <Link
                  href="/admin/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 text-sm"
                  style={{ color: "var(--color-brown-warm)", fontFamily: "var(--font-inter)", fontWeight: 500 }}
                >
                  <ShieldCheck size={14} />
                  {t("Administration", "Administration")}
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm"
                  style={{ color: "var(--color-brown-warm)" }}
                >
                  {t("Prendre rendez-vous →", "Book a visit →")}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
