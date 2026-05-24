"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { properties, neighborhoodData } from "@/data/properties";
import { NEIGHBORHOODS } from "@/lib/constants";
import PropertyCard from "@/components/PropertyCard";
import RevealText from "@/components/RevealText";
import { useLang } from "@/context/LanguageContext";

interface Props {
  params: Promise<{ slug: string }>;
}

function slugToName(slug: string): string {
  return (
    NEIGHBORHOODS.find(
      (n) => n.toLowerCase().replace(/[^a-z0-9]/g, "-") === slug
    ) || ""
  );
}

export default function QuartierDetailPage({ params }: Props) {
  const { slug } = use(params);
  const { t } = useLang();

  const name = slugToName(slug);
  if (!name) notFound();

  const data = neighborhoodData[name as keyof typeof neighborhoodData];
  const listings = properties.filter((p) => p.neighborhood === name);

  return (
    <div
      className="pt-32 pb-40"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      <div className="container-site">
        {/* Back */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.65, 0.05, 0.36, 1] }}
          className="mb-12"
        >
          <Link
            href="/quartiers"
            className="inline-flex items-center gap-2 text-sm transition-opacity hover:opacity-60"
            style={{
              fontFamily: "var(--font-inter)",
              color: "var(--color-brown-warm)",
            }}
          >
            <ArrowLeft size={14} />
            {t("Tous les quartiers", "All neighborhoods")}
          </Link>
        </motion.div>

        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-24 items-center">
          <div>
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "var(--color-brown-warm)",
                marginBottom: "1rem",
              }}
            >
              {t("Quartier", "Neighborhood")} ·{" "}
              {listings.length} {t("bien", "listing")}
              {listings.length !== 1 ? "s" : ""}
            </p>
            <RevealText
              as="h1"
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "clamp(3rem, 6vw, 5.5rem)",
                fontWeight: 300,
                letterSpacing: "-0.025em",
                color: "var(--color-blue-ink)",
                lineHeight: 1.0,
              }}
            >
              {name}
            </RevealText>
            {data && (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.4, ease: [0.65, 0.05, 0.36, 1] }}
                className="mt-6 text-base leading-relaxed max-w-lg"
                style={{
                  fontFamily: "var(--font-inter)",
                  color: "var(--color-brown-warm)",
                  fontSize: "1.0625rem",
                }}
              >
                {t(data.description.fr, data.description.en)}
              </motion.p>
            )}
          </div>

          {data && (
            <motion.div
              className="relative"
              style={{ height: 420 }}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, ease: [0.65, 0.05, 0.36, 1], delay: 0.2 }}
            >
              <Image
                src={data.image}
                alt={name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                style={{ borderRadius: "2px" }}
                priority
              />
            </motion.div>
          )}
        </div>

        {/* Listings */}
        {listings.length > 0 ? (
          <>
            <div
              className="border-t pt-16 mb-12"
              style={{ borderColor: "var(--color-bone)" }}
            >
              <h2
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "1.75rem",
                  fontWeight: 300,
                  letterSpacing: "-0.02em",
                  color: "var(--color-blue-ink)",
                }}
              >
                {t(`Biens disponibles à ${name}`, `Available listings in ${name}`)}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {listings.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          </>
        ) : (
          <div
            className="border-t pt-16 text-center"
            style={{ borderColor: "var(--color-bone)" }}
          >
            <p
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "1.375rem",
                fontWeight: 300,
                color: "var(--color-brown-warm)",
              }}
            >
              {t(
                "Aucun bien disponible actuellement dans ce quartier.",
                "No listings currently available in this neighborhood."
              )}
            </p>
            <Link
              href="/proprietes"
              className="mt-6 inline-block text-sm transition-opacity hover:opacity-60"
              style={{
                fontFamily: "var(--font-inter)",
                color: "var(--color-blue-ink)",
              }}
            >
              {t("Voir tous les biens →", "See all listings →")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
