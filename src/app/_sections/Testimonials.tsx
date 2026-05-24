"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useLang } from "@/context/LanguageContext";

const testimonials = [
  {
    quote: {
      fr: "DaKar Rentals a trouvé notre villa aux Almadies en moins d'une semaine. Une équipe qui comprend vraiment ce que signifie vivre à Dakar.",
      en: "DaKar Rentals found our Almadies villa in less than a week. A team that truly understands what it means to live in Dakar.",
    },
    author: "Sophie M.",
    role: { fr: "Expatriée française, Almadies", en: "French expat, Almadies" },
  },
  {
    quote: {
      fr: "L'appartement qu'ils nous ont proposé à Mermoz correspondait exactement à ce que nous cherchions — et à un prix en dessous de notre budget.",
      en: "The apartment they found us in Mermoz matched exactly what we were looking for — and under budget.",
    },
    author: "Kofi A.",
    role: { fr: "Diplomate, Mermoz", en: "Diplomat, Mermoz" },
  },
  {
    quote: {
      fr: "Un niveau de service qu'on ne s'attendait pas à trouver à Dakar. Réactifs, honnêtes, et avec un vrai sens du détail.",
      en: "A level of service we didn't expect to find in Dakar. Responsive, honest, and with a genuine eye for detail.",
    },
    author: "Aïssatou N.",
    role: { fr: "Entrepreneuse, Point E", en: "Entrepreneur, Point E" },
  },
];

export default function Testimonials() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="py-32 md:py-48"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      <div className="container-site">
        <div className="max-w-4xl">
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
            {t("Témoignages", "Testimonials")}
          </motion.p>

          <div className="clip-text-wrap mb-20">
            <motion.h2
              initial={{ y: "100%" }}
              animate={isInView ? { y: "0%" } : {}}
              transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1], delay: 0.1 }}
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "clamp(2rem, 3.5vw, 3rem)",
                fontWeight: 300,
                letterSpacing: "-0.02em",
                color: "var(--color-blue-ink)",
                lineHeight: 1.1,
              }}
            >
              {t("Ce que disent nos clients", "What our clients say")}
            </motion.h2>
          </div>

          <div className="space-y-20">
            {testimonials.map((item, i) => (
              <motion.div
                key={i}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.8,
                  ease: [0.65, 0.05, 0.36, 1],
                  delay: 0.2 + i * 0.12,
                }}
              >
                <div className="lg:col-span-1 hidden lg:block">
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      letterSpacing: "0.15em",
                      color: "var(--color-brown-soft)",
                    }}
                  >
                    0{i + 1}
                  </span>
                </div>

                <div className="lg:col-span-11">
                  <blockquote>
                    <p
                      style={{
                        fontFamily: "var(--font-fraunces)",
                        fontSize: "clamp(1.25rem, 2vw, 1.625rem)",
                        fontStyle: "italic",
                        fontWeight: 300,
                        letterSpacing: "-0.01em",
                        color: "var(--color-brown-deep)",
                        lineHeight: 1.55,
                        marginBottom: "1.5rem",
                      }}
                    >
                      &ldquo;{t(item.quote.fr, item.quote.en)}&rdquo;
                    </p>
                    <footer>
                      <p
                        style={{
                          fontFamily: "var(--font-inter)",
                          fontSize: "0.9375rem",
                          color: "var(--color-brown-deep)",
                          fontWeight: 500,
                        }}
                      >
                        {item.author}
                      </p>
                      <p
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.65rem",
                          letterSpacing: "0.15em",
                          textTransform: "uppercase",
                          color: "var(--color-brown-warm)",
                          marginTop: "0.25rem",
                        }}
                      >
                        {t(item.role.fr, item.role.en)}
                      </p>
                    </footer>
                  </blockquote>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
