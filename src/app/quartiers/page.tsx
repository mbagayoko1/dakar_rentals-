"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLang } from "@/context/LanguageContext";
import { properties, neighborhoodData } from "@/data/properties";
import { NEIGHBORHOODS } from "@/lib/constants";
import RevealText from "@/components/RevealText";

const allNeighborhoods = NEIGHBORHOODS.filter((n) => n !== "Nianing");

export default function QuartiersPage() {
  const { t } = useLang();

  return (
    <div className="pt-32 pb-40" style={{ backgroundColor: "var(--color-ivory)" }}>
      <div className="container-site">
        {/* Hero text */}
        <div className="mb-20">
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
            {t("Atlas", "Atlas")}
          </p>
          <RevealText
            as="h1"
            style={{
              fontFamily: "var(--font-fraunces)",
              fontSize: "clamp(2.5rem, 5vw, 5rem)",
              fontWeight: 300,
              letterSpacing: "-0.025em",
              color: "var(--color-blue-ink)",
              lineHeight: 1.05,
            }}
          >
            {t("Les quartiers\nde Dakar.", "Dakar's\nneighborhoods.")}
          </RevealText>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.65, 0.05, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed"
            style={{
              fontFamily: "var(--font-inter)",
              color: "var(--color-brown-warm)",
            }}
          >
            {t(
              "De la presqu'île du Cap-Vert à la Petite Côte, explorez chaque quartier et découvrez les biens disponibles.",
              "From the Cap-Vert peninsula to the Petite Côte, explore every neighborhood and discover available listings."
            )}
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {allNeighborhoods.map((name, i) => {
            const data = neighborhoodData[name as keyof typeof neighborhoodData];
            const count = properties.filter((p) => p.neighborhood === name).length;
            const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "-");

            return (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.65, 0.05, 0.36, 1],
                  delay: i * 0.07,
                }}
              >
                <Link href={`/quartiers/${slug}`} className="group block">
                  <div
                    className="relative overflow-hidden"
                    style={{ height: 320, backgroundColor: "var(--color-bone)" }}
                  >
                    {data ? (
                      <Image
                        src={data.image}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="shimmer w-full h-full" />
                    )}

                    {/* Overlay */}
                    <div
                      className="absolute inset-0 flex flex-col justify-end p-6"
                      style={{
                        background: "linear-gradient(to top, rgba(42,24,16,0.85) 0%, transparent 50%)",
                      }}
                    >
                      <h2
                        style={{
                          fontFamily: "var(--font-fraunces)",
                          fontSize: "1.5rem",
                          fontWeight: 300,
                          color: "var(--color-ivory)",
                          letterSpacing: "-0.01em",
                        }}
                      >
                        {name}
                      </h2>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.65rem",
                          letterSpacing: "0.15em",
                          textTransform: "uppercase",
                          color: "rgba(245,241,234,0.6)",
                          marginTop: "0.3rem",
                        }}
                      >
                        {count} {t("bien", "listing")}
                        {count > 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
