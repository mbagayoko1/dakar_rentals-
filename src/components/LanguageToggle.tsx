"use client";

import { useLang } from "@/context/LanguageContext";
import { motion } from "framer-motion";

export default function LanguageToggle({
  className = "",
}: {
  className?: string;
}) {
  const { lang, toggleLang } = useLang();

  return (
    <button
      onClick={toggleLang}
      className={`relative flex items-center gap-1 text-xs font-mono tracking-widest uppercase ${className}`}
      style={{
        fontFamily: "var(--font-mono), monospace",
        color: "var(--color-brown-warm)",
      }}
      aria-label="Toggle language"
    >
      <span
        style={{
          color: lang === "fr" ? "var(--color-brown-deep)" : "var(--color-brown-soft)",
          transition: "color 0.3s ease",
          fontWeight: lang === "fr" ? 500 : 400,
        }}
      >
        FR
      </span>
      <span style={{ color: "var(--color-brown-soft)" }}>/</span>
      <span
        style={{
          color: lang === "en" ? "var(--color-brown-deep)" : "var(--color-brown-soft)",
          transition: "color 0.3s ease",
          fontWeight: lang === "en" ? 500 : 400,
        }}
      >
        EN
      </span>
    </button>
  );
}
