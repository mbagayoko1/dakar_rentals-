"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLang } from "@/context/LanguageContext";
import RevealText from "@/components/RevealText";

type Value = { n: string; titleFr: string; titleEn: string; descFr: string; descEn: string };
type TeamMember = { name: string; roleFr: string; roleEn: string; bioFr: string; bioEn: string; image: string };

interface Props {
  headline: { fr: string; en: string };
  body: { fr: string; en: string };
  body2: { fr: string; en: string };
  heroImage: string;
  values: Value[];
  team: TeamMember[];
}

export default function AboutClient({ headline, body, body2, heroImage, values, team }: Props) {
  const { t } = useLang();

  return (
    <div className="pt-32 pb-40" style={{ backgroundColor: "var(--color-ivory)" }}>
      {/* Hero */}
      <div className="container-site mb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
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
              {t("À propos", "About")}
            </motion.p>
            <RevealText
              as="h1"
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "clamp(2.75rem, 5.5vw, 5.5rem)",
                fontWeight: 300,
                letterSpacing: "-0.025em",
                color: "var(--color-blue-ink)",
                lineHeight: 1.05,
              }}
            >
              {t(headline.fr, headline.en)}
            </RevealText>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: [0.65, 0.05, 0.36, 1] }}
              className="mt-8 leading-relaxed max-w-[55ch]"
              style={{
                fontFamily: "var(--font-inter)",
                fontSize: "1.0625rem",
                color: "var(--color-brown-warm)",
              }}
            >
              {t(body.fr, body.en)}
            </motion.p>
            {body2.fr && (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.65, ease: [0.65, 0.05, 0.36, 1] }}
                className="mt-5 leading-relaxed max-w-[55ch]"
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "1.0625rem",
                  color: "var(--color-brown-warm)",
                }}
              >
                {t(body2.fr, body2.en)}
              </motion.p>
            )}
          </div>

          {heroImage && (
            <motion.div
              className="lg:col-span-5 relative"
              style={{ height: 500 }}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.65, 0.05, 0.36, 1] }}
            >
              <Image
                src={heroImage}
                alt="DaKar Rentals"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
                style={{ borderRadius: "2px" }}
                priority
                unoptimized={heroImage.startsWith("/uploads/")}
              />
            </motion.div>
          )}
        </div>
      </div>

      {/* Values */}
      {values.length > 0 && (
        <div className="py-24 md:py-32" style={{ backgroundColor: "var(--color-bone)" }}>
          <div className="container-site">
            <h2
              className="mb-16"
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
                fontWeight: 300,
                letterSpacing: "-0.02em",
                color: "var(--color-blue-ink)",
              }}
            >
              {t("Nos valeurs", "Our values")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {values.map((v, i) => (
                <motion.div
                  key={v.n}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: [0.65, 0.05, 0.36, 1], delay: i * 0.1 }}
                >
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      color: "var(--color-brown-soft)",
                      letterSpacing: "0.15em",
                      marginBottom: "1rem",
                    }}
                  >
                    {v.n}
                  </p>
                  <h3
                    style={{
                      fontFamily: "var(--font-fraunces)",
                      fontSize: "1.375rem",
                      fontWeight: 300,
                      color: "var(--color-brown-deep)",
                      marginBottom: "0.75rem",
                    }}
                  >
                    {t(v.titleFr, v.titleEn)}
                  </h3>
                  <p
                    style={{
                      fontFamily: "var(--font-inter)",
                      fontSize: "0.9375rem",
                      color: "var(--color-brown-warm)",
                      lineHeight: 1.6,
                    }}
                  >
                    {t(v.descFr, v.descEn)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Team */}
      {team.length > 0 && (
        <div className="container-site py-24 md:py-32">
          <h2
            className="mb-16"
            style={{
              fontFamily: "var(--font-fraunces)",
              fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
              fontWeight: 300,
              letterSpacing: "-0.02em",
              color: "var(--color-blue-ink)",
            }}
          >
            {t("L'équipe", "The team")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.65, 0.05, 0.36, 1], delay: i * 0.1 }}
              >
                <div className="relative mb-6 overflow-hidden" style={{ height: 360 }}>
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-top"
                    style={{ borderRadius: "2px" }}
                    unoptimized={member.image.startsWith("/uploads/")}
                  />
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-fraunces)",
                    fontSize: "1.25rem",
                    fontWeight: 400,
                    color: "var(--color-brown-deep)",
                  }}
                >
                  {member.name}
                </h3>
                <p
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.65rem",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "var(--color-brown-warm)",
                    marginTop: "0.25rem",
                    marginBottom: "0.75rem",
                  }}
                >
                  {t(member.roleFr, member.roleEn)}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-inter)",
                    fontSize: "0.9375rem",
                    color: "var(--color-brown-warm)",
                    lineHeight: 1.6,
                  }}
                >
                  {t(member.bioFr, member.bioEn)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
