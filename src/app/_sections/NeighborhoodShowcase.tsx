"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useLang } from "@/context/LanguageContext";
import { ArrowUpRight } from "lucide-react";

type ShowcaseNeighborhood = {
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  image: string;
  count: number;
};

interface Props {
  neighborhoods: ShowcaseNeighborhood[];
}

export default function NeighborhoodShowcase({ neighborhoods }: Props) {
  const { t } = useLang();
  const titleRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(titleRef, { once: true, margin: "-100px" });

  if (neighborhoods.length === 0) return null;

  return (
    <section
      className="py-32 md:py-40 overflow-hidden"
      style={{ backgroundColor: "var(--color-bone)" }}
    >
      <div className="container-site mb-16" ref={titleRef}>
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
          {t("Quartiers", "Neighborhoods")}
        </motion.p>
        <div className="flex flex-col sm:flex-row sm:items-end gap-6">
          <div className="clip-text-wrap flex-1">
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
              {t("Dakar, quartier par quartier", "Dakar, neighborhood by neighborhood")}
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <Link
              href="/quartiers"
              className="inline-flex items-center gap-2 text-sm group transition-opacity hover:opacity-60"
              style={{ fontFamily: "var(--font-inter)", color: "var(--color-brown-deep)" }}
            >
              {t("Atlas des quartiers", "Neighborhood atlas")}
              <ArrowUpRight
                size={14}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Grid */}
      <div className="container-site">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {neighborhoods.map((n, i) => (
            <motion.div
              key={n.slug}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, ease: [0.65, 0.05, 0.36, 1], delay: i * 0.08 }}
            >
              <Link href={`/quartiers/${n.slug}`} className="block group">
                {/* Image */}
                <div className="relative overflow-hidden" style={{ height: 320 }}>
                  {n.image ? (
                    <Image
                      src={n.image}
                      alt={t(n.nameFr, n.nameEn)}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      unoptimized={n.image.startsWith("/uploads/")}
                    />
                  ) : (
                    <div className="shimmer w-full h-full" />
                  )}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-500"
                    style={{ backgroundColor: "var(--color-blue-ink)" }}
                  />
                  {/* Count badge */}
                  <div className="absolute top-4 right-4">
                    <span
                      className="px-3 py-1 text-xs"
                      style={{
                        fontFamily: "var(--font-mono)",
                        backgroundColor: "rgba(245,241,234,0.92)",
                        color: "var(--color-brown-deep)",
                        borderRadius: "2px",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {n.count} {t("bien", "listing")}
                      {n.count > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* Text */}
                <div className="pt-5">
                  <h3
                    style={{
                      fontFamily: "var(--font-fraunces)",
                      fontSize: "1.375rem",
                      fontWeight: 300,
                      letterSpacing: "-0.01em",
                      color: "var(--color-brown-deep)",
                      marginBottom: "0.5rem",
                    }}
                  >
                    {t(n.nameFr, n.nameEn)}
                  </h3>
                  <p
                    className="text-sm leading-relaxed line-clamp-2"
                    style={{ color: "var(--color-brown-warm)" }}
                  >
                    {t(n.descriptionFr, n.descriptionEn)}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
