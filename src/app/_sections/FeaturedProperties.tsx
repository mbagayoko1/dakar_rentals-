"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useLang } from "@/context/LanguageContext";
import type { Property } from "@/data/properties";
import { formatXOFMonthly } from "@/lib/constants";
import { ArrowUpRight, BedDouble, Maximize2 } from "lucide-react";

export default function FeaturedProperties({ properties }: { properties: Property[] }) {
  const featured = properties.slice(0, 4);
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      className="py-32 md:py-48"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      <div className="container-site">
        {/* Header */}
        <div
          ref={ref}
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 gap-6"
        >
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.65, 0.05, 0.36, 1] }}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "var(--color-brown-warm)",
                marginBottom: "1rem",
              }}
            >
              {t("Sélection", "Selection")}
            </motion.p>

            <div className="clip-text-wrap">
              <motion.h2
                initial={{ y: "100%" }}
                animate={isInView ? { y: "0%" } : {}}
                transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1], delay: 0.1 }}
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "clamp(2.25rem, 4vw, 3.5rem)",
                  fontWeight: 300,
                  letterSpacing: "-0.02em",
                  color: "var(--color-blue-ink)",
                  lineHeight: 1.1,
                }}
              >
                {t("Biens d'exception", "Exceptional properties")}
              </motion.h2>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.65, 0.05, 0.36, 1] }}
          >
            <Link
              href="/proprietes"
              className="inline-flex items-center gap-2 text-sm group transition-opacity hover:opacity-60"
              style={{
                fontFamily: "var(--font-inter)",
                color: "var(--color-brown-deep)",
                letterSpacing: "0.02em",
              }}
            >
              {t("Voir tous les biens", "See all listings")}
              <ArrowUpRight
                size={14}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
              />
            </Link>
          </motion.div>
        </div>

        {/* Asymmetric grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
          {/* Large card — 7 cols */}
          <motion.div
            className="lg:col-span-7 lg:row-span-2"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1] }}
          >
            <FeaturedCard property={featured[0]} large />
          </motion.div>

          {/* 3 small cards */}
          {featured.slice(1).map((p, i) => (
            <motion.div
              key={p.id}
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.8,
                ease: [0.65, 0.05, 0.36, 1],
                delay: (i + 1) * 0.1,
              }}
            >
              <FeaturedCard property={p} large={false} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedCard({
  property,
  large,
}: {
  property: Property;
  large: boolean;
}) {
  const { t } = useLang();

  return (
    <Link href={`/proprietes/${property.slug}`} className="block group h-full">
      <div
        className="relative overflow-hidden h-full"
        style={{
          minHeight: large ? 560 : 240,
          backgroundColor: "var(--color-bone)",
        }}
      >
        <Image
          src={property.images[0]}
          alt={t(property.title.fr, property.title.en)}
          fill
          sizes={large ? "(max-width: 1024px) 100vw, 58vw" : "(max-width: 1024px) 100vw, 42vw"}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Brown reveal overlay on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500"
          style={{ backgroundColor: "var(--color-brown-deep)" }}
        />

        {/* Info overlay */}
        <div
          className="absolute bottom-0 left-0 right-0 p-5 lg:p-7"
          style={{
            background:
              "linear-gradient(to top, rgba(42,24,16,0.9) 0%, rgba(42,24,16,0.4) 60%, transparent 100%)",
          }}
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "rgba(245,241,234,0.6)",
                  marginBottom: "0.5rem",
                }}
              >
                {property.neighborhood}
              </p>
              <h3
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: large ? "1.625rem" : "1.25rem",
                  fontWeight: 300,
                  letterSpacing: "-0.01em",
                  color: "var(--color-ivory)",
                  lineHeight: 1.2,
                }}
              >
                {t(property.title.fr, property.title.en)}
              </h3>

              {large && (
                <div className="flex items-center gap-4 mt-3">
                  <span
                    className="flex items-center gap-1.5"
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      color: "rgba(245,241,234,0.7)",
                    }}
                  >
                    <BedDouble size={11} />
                    {property.bedrooms}
                  </span>
                  <span
                    className="flex items-center gap-1.5"
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      color: "rgba(245,241,234,0.7)",
                    }}
                  >
                    <Maximize2 size={11} />
                    {property.surfaceSqm} m²
                  </span>
                </div>
              )}
            </div>

            <div className="shrink-0 text-right">
              <p
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.8125rem",
                  color: "var(--color-ivory)",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                {formatXOFMonthly(property.priceMonthly)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
