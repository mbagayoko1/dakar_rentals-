"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLang } from "@/context/LanguageContext";
import RevealText from "@/components/RevealText";

type Neighborhood = {
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  image: string;
  count: number;
};

interface Props {
  headline: { fr: string; en: string };
  subheadline: { fr: string; en: string };
  neighborhoods: Neighborhood[];
}

export default function QuartiersClient({ headline, subheadline, neighborhoods }: Props) {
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
            {t(headline.fr, headline.en)}
          </RevealText>
          {(subheadline.fr || subheadline.en) && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: [0.65, 0.05, 0.36, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed"
              style={{ fontFamily: "var(--font-inter)", color: "var(--color-brown-warm)" }}
            >
              {t(subheadline.fr, subheadline.en)}
            </motion.p>
          )}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {neighborhoods.map((n, i) => (
            <motion.div
              key={n.slug}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.65, 0.05, 0.36, 1], delay: i * 0.07 }}
            >
              <Link href={`/quartiers/${n.slug}`} className="group block">
                <div
                  className="relative overflow-hidden"
                  style={{ height: 320, backgroundColor: "var(--color-bone)" }}
                >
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

                  {/* Overlay */}
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-6"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(42,24,16,0.85) 0%, transparent 50%)",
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
                      {t(n.nameFr, n.nameEn)}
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
                      {n.count} {t("bien", "listing")}
                      {n.count > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
