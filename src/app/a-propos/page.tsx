"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLang } from "@/context/LanguageContext";
import RevealText from "@/components/RevealText";
import type { Metadata } from "next";

const team = [
  {
    name: "Moussa Diallo",
    role: { fr: "Fondateur & Directeur", en: "Founder & Director" },
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    bio: {
      fr: "15 ans d'expérience dans l'immobilier de prestige à Dakar.",
      en: "15 years of experience in Dakar's luxury real estate market.",
    },
  },
  {
    name: "Fatou Ndiaye",
    role: { fr: "Directrice commerciale", en: "Commercial Director" },
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80",
    bio: {
      fr: "Spécialiste des quartiers diplomatiques et des résidences haut de gamme.",
      en: "Specialist in diplomatic neighborhoods and upmarket residences.",
    },
  },
  {
    name: "Ibrahima Sow",
    role: { fr: "Conseiller Petite Côte", en: "Petite Côte Advisor" },
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    bio: {
      fr: "Expert en villas balnéaires à Saly, Somone et Nianing.",
      en: "Expert in coastal villas in Saly, Somone, and Nianing.",
    },
  },
];

const values = [
  {
    n: "01",
    fr: "Curation",
    en: "Curation",
    desc: {
      fr: "Nous ne listons que des propriétés qui nous inspirent.",
      en: "We only list properties that inspire us.",
    },
  },
  {
    n: "02",
    fr: "Transparence",
    en: "Transparency",
    desc: {
      fr: "Des prix clairs, sans frais cachés ni surprise.",
      en: "Clear pricing, no hidden fees, no surprises.",
    },
  },
  {
    n: "03",
    fr: "Réactivité",
    en: "Responsiveness",
    desc: {
      fr: "Une réponse garantie sous 24 heures, toujours.",
      en: "A guaranteed response within 24 hours, always.",
    },
  },
  {
    n: "04",
    fr: "Connaissance locale",
    en: "Local knowledge",
    desc: {
      fr: "8 ans d'immersion dans les quartiers dakarois.",
      en: "8 years of immersion in Dakar's neighborhoods.",
    },
  },
];

export default function AboutPage() {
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
              {t(
                "Huit ans à raconter\nDakar par ses espaces.",
                "Eight years telling\nDakar through its spaces."
              )}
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
              {t(
                "DaKar Rentals est né d'une conviction simple : les plus belles propriétés de Dakar méritent une agence à leur hauteur. Une agence qui comprend que louer un appartement aux Almadies ou une villa à Saly, c'est choisir un style de vie — pas simplement un toit.",
                "DaKar Rentals was born from a simple conviction: Dakar's finest properties deserve an agency that matches them. An agency that understands that renting an apartment in Almadies or a villa in Saly means choosing a lifestyle — not simply a roof."
              )}
            </motion.p>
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
              {t(
                "Depuis 2016, nous accompagnons expatriés, diplomates, entrepreneurs et familles dakaroises dans leur recherche du bien idéal. Avec exigence. Avec sincérité.",
                "Since 2016, we have guided expats, diplomats, entrepreneurs and Dakar families in their search for the ideal property. With rigor. With sincerity."
              )}
            </motion.p>
          </div>

          <motion.div
            className="lg:col-span-5 relative"
            style={{ height: 500 }}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.65, 0.05, 0.36, 1] }}
          >
            <Image
              src="https://images.unsplash.com/photo-1613977257363-707ba9348227?w=900&q=80"
              alt="DaKar Rentals"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
              style={{ borderRadius: "2px" }}
              priority
            />
          </motion.div>
        </div>
      </div>

      {/* Values */}
      <div
        className="py-24 md:py-32"
        style={{ backgroundColor: "var(--color-bone)" }}
      >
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
                  {t(v.fr, v.en)}
                </h3>
                <p
                  style={{
                    fontFamily: "var(--font-inter)",
                    fontSize: "0.9375rem",
                    color: "var(--color-brown-warm)",
                    lineHeight: 1.6,
                  }}
                >
                  {t(v.desc.fr, v.desc.en)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Team */}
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
              <div
                className="relative mb-6 overflow-hidden"
                style={{ height: 360 }}
              >
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover object-top"
                  style={{ borderRadius: "2px" }}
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
                {t(member.role.fr, member.role.en)}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "0.9375rem",
                  color: "var(--color-brown-warm)",
                  lineHeight: 1.6,
                }}
              >
                {t(member.bio.fr, member.bio.en)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
