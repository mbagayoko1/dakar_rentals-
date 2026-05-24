"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import Marquee from "@/components/Marquee";
import { useLang } from "@/context/LanguageContext";
import { NEIGHBORHOODS } from "@/lib/constants";
import { ArrowUpRight } from "lucide-react";

const EASE = [0.65, 0.05, 0.36, 1] as const;

export default function HomeHero() {
  const { t } = useLang();

  return (
    <section
      className="relative min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      {/* Main content */}
      <div className="flex-1 container-site flex flex-col lg:flex-row items-center pt-32 pb-20 lg:pt-40 lg:pb-0 gap-12 lg:gap-0">
        {/* Left — Text */}
        <div className="flex-1 lg:pr-8 z-10">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
            className="flex items-center gap-3 mb-8"
          >
            <span
              className="h-px w-10 inline-block"
              style={{ backgroundColor: "var(--color-brown-soft)" }}
            />
            <span
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: "0.7rem",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "var(--color-brown-warm)",
              }}
            >
              {t("Dakar · Sénégal · Petite Côte", "Dakar · Senegal · Petite Côte")}
            </span>
          </motion.div>

          {/* Headline */}
          <h1
            style={{
              fontFamily: "var(--font-fraunces), serif",
              fontWeight: 300,
              letterSpacing: "-0.025em",
              lineHeight: 1.02,
              color: "var(--color-blue-ink)",
            }}
          >
            {t("Habiter Dakar,\nautrement.", "Live Dakar,\nbeautifully.")
              .split("\n")
              .map((line, i) => (
                <span key={i} className="clip-text-wrap block">
                  <motion.span
                    style={{ display: "block", fontSize: "clamp(3.5rem, 8vw, 7.5rem)" }}
                    initial={{ y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      duration: 1.1,
                      ease: EASE,
                      delay: 0.5 + i * 0.07,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
          </h1>

          {/* Subhead */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
            className="mt-8 max-w-md leading-relaxed"
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              color: "var(--color-brown-warm)",
              fontSize: "1.0625rem",
            }}
          >
            {t(
              "Une sélection irréprochable de villas, appartements et studios dans les quartiers les plus désirables de Dakar.",
              "An impeccable selection of villas, apartments and studios in Dakar's most desirable neighborhoods."
            )}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05, ease: EASE }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link
              href="/proprietes"
              className="inline-flex items-center gap-2 px-7 py-4 text-sm font-medium transition-all duration-300 hover:opacity-80 group"
              style={{
                backgroundColor: "var(--color-blue-ink)",
                color: "var(--color-ivory)",
                fontFamily: "var(--font-inter)",
                borderRadius: "2px",
                letterSpacing: "0.02em",
              }}
            >
              {t("Explorer les biens", "Explore listings")}
              <ArrowUpRight
                size={14}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
              />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-7 py-4 text-sm transition-all duration-300 hover:opacity-60"
              style={{
                color: "var(--color-brown-deep)",
                fontFamily: "var(--font-inter)",
                border: "1px solid var(--color-brown-soft)",
                borderRadius: "2px",
                letterSpacing: "0.02em",
              }}
            >
              {t("Prendre rendez-vous", "Book a visit")}
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.3, ease: EASE }}
            className="mt-16 flex gap-10"
          >
            {[
              { n: "120+", fr: "Biens", en: "Listings" },
              { n: "12", fr: "Quartiers", en: "Neighborhoods" },
              { n: "4.9", fr: "Note client", en: "Client rating" },
            ].map((s) => (
              <div key={s.n}>
                <p
                  style={{
                    fontFamily: "var(--font-fraunces), serif",
                    fontSize: "1.75rem",
                    fontWeight: 300,
                    color: "var(--color-blue-ink)",
                    lineHeight: 1,
                  }}
                >
                  {s.n}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "0.65rem",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "var(--color-brown-warm)",
                    marginTop: "0.3rem",
                  }}
                >
                  {t(s.fr, s.en)}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — Hero Image */}
        <motion.div
          className="w-full lg:w-[42%] shrink-0 relative"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.2, delay: 0.4, ease: EASE }}
          style={{ height: "clamp(400px, 65vh, 700px)" }}
        >
          <div className="relative h-full overflow-hidden" style={{ borderRadius: "2px" }}>
            {/* Ken Burns: scale the image wrapper, clip overflow above */}
            <motion.div
              className="absolute inset-0"
              animate={{ scale: 1.07 }}
              transition={{ duration: 14, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
            >
              <Image
                src="https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80"
                alt="Villa d'exception aux Almadies, Dakar"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
                priority
                style={{ objectPosition: "center top" }}
              />
            </motion.div>

            {/* Info card overlay */}
            <motion.div
              className="absolute bottom-6 left-6 right-6 p-5"
              style={{
                backgroundColor: "rgba(245, 241, 234, 0.95)",
                backdropFilter: "blur(8px)",
                borderRadius: "2px",
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.4, ease: EASE }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    style={{
                      fontFamily: "var(--font-fraunces)",
                      fontSize: "1.0625rem",
                      color: "var(--color-brown-deep)",
                      fontWeight: 400,
                    }}
                  >
                    Villa Prestige Almadies
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      color: "var(--color-brown-warm)",
                      letterSpacing: "0.1em",
                      marginTop: "0.25rem",
                    }}
                  >
                    DKR-ALM-0142
                  </p>
                </div>
                <div className="text-right">
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.875rem",
                      color: "var(--color-blue-ink)",
                      fontWeight: 500,
                    }}
                  >
                    3 800 000 FCFA
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      color: "var(--color-brown-warm)",
                      letterSpacing: "0.1em",
                    }}
                  >
                    / mois
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Marquee */}
      <div
        className="border-t py-4 mt-0 lg:mt-auto"
        style={{ borderColor: "var(--color-bone)" }}
      >
        <Marquee
          items={[...NEIGHBORHOODS]}
          speed={28}
        />
      </div>
    </section>
  );
}
