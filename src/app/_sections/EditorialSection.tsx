"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useLang } from "@/context/LanguageContext";

export default function EditorialSection() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="py-32 md:py-48"
      style={{ backgroundColor: "var(--color-brown-rich)" }}
    >
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Image */}
          <motion.div
            className="relative order-last lg:order-first"
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, ease: [0.65, 0.05, 0.36, 1] }}
            style={{ height: "clamp(360px, 55vw, 600px)" }}
          >
            <Image
              src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80"
              alt={t("Notre approche — DaKar Rentals", "Our approach — DaKar Rentals")}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              style={{ borderRadius: "2px" }}
            />
          </motion.div>

          {/* Text */}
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
                color: "var(--color-brown-soft)",
                marginBottom: "1.5rem",
              }}
            >
              {t("Notre approche", "Our approach")}
            </motion.p>

            <div className="clip-text-wrap mb-3">
              <motion.h2
                initial={{ y: "100%" }}
                animate={isInView ? { y: "0%" } : {}}
                transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1], delay: 0.1 }}
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "clamp(2rem, 3.5vw, 3rem)",
                  fontWeight: 300,
                  letterSpacing: "-0.02em",
                  color: "var(--color-ivory)",
                  lineHeight: 1.15,
                }}
              >
                {t(
                  "La location n'est pas une transaction.",
                  "Renting is not a transaction."
                )}
              </motion.h2>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.65, 0.05, 0.36, 1] }}
              className="mt-8 space-y-5"
            >
              <p
                className="leading-relaxed"
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "1.0625rem",
                  color: "rgba(245,241,234,0.75)",
                }}
              >
                {t(
                  "Chez DaKar Rentals, chaque bien est une histoire. Nous ne référençons que des propriétés qui nous inspirent — des espaces qui ont un caractère, une âme, et qui méritent d'être habités avec intention.",
                  "At DaKar Rentals, every property is a story. We only list properties that inspire us — spaces with character, a soul, and that deserve to be lived in with intention."
                )}
              </p>
              <p
                className="leading-relaxed"
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "1.0625rem",
                  color: "rgba(245,241,234,0.75)",
                }}
              >
                {t(
                  "Notre équipe connaît chaque quartier dans ses moindres détails. Nous écoutons, nous conseillons, et nous trouvons — souvent en quelques jours — la propriété qui vous ressemble vraiment.",
                  "Our team knows every neighborhood in its finest details. We listen, we advise, and we find — often within days — the property that truly reflects you."
                )}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="mt-12 flex items-center gap-6"
            >
              <div
                className="w-14 h-14 rounded-full overflow-hidden relative"
              >
                <Image
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80"
                  alt="Moussa Diallo"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-fraunces)",
                    fontSize: "1rem",
                    color: "var(--color-ivory)",
                    fontWeight: 400,
                  }}
                >
                  Moussa Diallo
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.65rem",
                    color: "var(--color-brown-soft)",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    marginTop: "0.25rem",
                  }}
                >
                  {t("Fondateur · DaKar Rentals", "Founder · DaKar Rentals")}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
