"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import NumberCounter from "@/components/NumberCounter";
import { useLang } from "@/context/LanguageContext";

const stats = [
  { target: 120, suffix: "+", fr: "Biens curatés", en: "Curated listings" },
  { target: 12, suffix: "", fr: "Quartiers", en: "Neighborhoods" },
  { target: 8, suffix: "", fr: "Ans d'expérience", en: "Years of experience" },
  { target: 98, suffix: "%", fr: "Clients satisfaits", en: "Satisfied clients" },
];

export default function NumbersStrip() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="py-24 md:py-32 border-y"
      style={{
        backgroundColor: "var(--color-ivory)",
        borderColor: "var(--color-bone)",
      }}
    >
      <div className="container-site">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-0 lg:divide-x"
          style={{ "--divide-color": "var(--color-bone)" } as React.CSSProperties}>
          {stats.map((stat, i) => (
            <motion.div
              key={stat.fr}
              className="text-center lg:px-12 first:pl-0 last:pr-0"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.7,
                ease: [0.65, 0.05, 0.36, 1],
                delay: i * 0.1,
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "clamp(3rem, 5vw, 4.5rem)",
                  fontWeight: 300,
                  letterSpacing: "-0.03em",
                  color: "var(--color-blue-ink)",
                  lineHeight: 1,
                }}
              >
                <NumberCounter
                  target={stat.target}
                  suffix={stat.suffix}
                  duration={1800}
                />
              </p>
              <p
                className="mt-3"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--color-brown-warm)",
                }}
              >
                {t(stat.fr, stat.en)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
