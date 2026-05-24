"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, Check } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import PropertyMap from "@/components/PropertyMap";
import RevealText from "@/components/RevealText";

const PROPERTY_TYPES = [
  { value: "villa", fr: "Villa", en: "Villa" },
  { value: "apartment", fr: "Appartement", en: "Apartment" },
  { value: "studio", fr: "Studio", en: "Studio" },
  { value: "office", fr: "Bureau", en: "Office" },
];

export default function ContactPage() {
  const { t } = useLang();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.875rem 1rem",
    border: "1px solid var(--color-bone)",
    backgroundColor: "transparent",
    fontFamily: "var(--font-inter)",
    fontSize: "0.9375rem",
    color: "var(--color-brown-deep)",
    borderRadius: "2px",
    outline: "none",
    transition: "border-color 0.2s ease",
  };

  return (
    <div
      className="pt-32 pb-40"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      <div className="container-site">
        {/* Header */}
        <div className="mb-20">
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
            {t("Contact", "Contact")}
          </motion.p>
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
            {t("Parlons de votre\nprojet.", "Let's talk about\nyour project.")}
          </RevealText>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.65, 0.05, 0.36, 1] }}
          >
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
                  style={{ backgroundColor: "var(--color-bone)" }}
                >
                  <Check size={24} style={{ color: "var(--color-brown-deep)" }} />
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-fraunces)",
                    fontSize: "1.75rem",
                    fontWeight: 300,
                    color: "var(--color-blue-ink)",
                    marginBottom: "0.75rem",
                  }}
                >
                  {t("Message envoyé !", "Message sent!")}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-inter)",
                    color: "var(--color-brown-warm)",
                  }}
                >
                  {t(
                    "Nous vous répondrons sous 24 heures.",
                    "We'll respond within 24 hours."
                  )}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      className="block text-xs mb-2"
                      style={{
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "var(--color-brown-warm)",
                      }}
                    >
                      {t("Nom", "Name")} *
                    </label>
                    <input style={fieldStyle} type="text" required placeholder="Jean Dupont" />
                  </div>
                  <div>
                    <label
                      className="block text-xs mb-2"
                      style={{
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "var(--color-brown-warm)",
                      }}
                    >
                      {t("Téléphone", "Phone")}
                    </label>
                    <input style={fieldStyle} type="tel" placeholder="+221 77 000 00 00" />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs mb-2"
                    style={{
                      fontFamily: "var(--font-mono)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--color-brown-warm)",
                    }}
                  >
                    Email *
                  </label>
                  <input
                    style={fieldStyle}
                    type="email"
                    required
                    placeholder="jean@email.com"
                  />
                </div>

                <div>
                  <label
                    className="block text-xs mb-2"
                    style={{
                      fontFamily: "var(--font-mono)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--color-brown-warm)",
                    }}
                  >
                    {t("Type de bien recherché", "Type of property sought")}
                  </label>
                  <select
                    style={fieldStyle}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      {t("Choisissez...", "Choose...")}
                    </option>
                    {PROPERTY_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {t(pt.fr, pt.en)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    className="block text-xs mb-2"
                    style={{
                      fontFamily: "var(--font-mono)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--color-brown-warm)",
                    }}
                  >
                    {t("Message", "Message")} *
                  </label>
                  <textarea
                    style={{ ...fieldStyle, minHeight: 140, resize: "vertical" }}
                    required
                    placeholder={t(
                      "Décrivez votre projet de location...",
                      "Describe your rental project..."
                    )}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 text-sm font-medium transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: "var(--color-blue-ink)",
                    color: "var(--color-ivory)",
                    fontFamily: "var(--font-inter)",
                    letterSpacing: "0.02em",
                    borderRadius: "2px",
                  }}
                >
                  {t("Envoyer le message", "Send message")}
                </button>
              </form>
            )}
          </motion.div>

          {/* Info + Map */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.65, 0.05, 0.36, 1] }}
          >
            <div className="space-y-8 mb-10">
              {[
                {
                  icon: MapPin,
                  label: t("Adresse", "Address"),
                  value: "Almadies, Dakar, Sénégal",
                },
                {
                  icon: Phone,
                  label: t("Téléphone", "Phone"),
                  value: "+221 33 867 00 00",
                },
                {
                  icon: Mail,
                  label: "Email",
                  value: "contact@dakar-rentals.com",
                },
                {
                  icon: Clock,
                  label: t("Horaires", "Hours"),
                  value: t("Lun–Sam, 8h–18h", "Mon–Sat, 8am–6pm"),
                },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "var(--color-bone)" }}
                  >
                    <Icon size={15} style={{ color: "var(--color-brown-warm)" }} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.65rem",
                        letterSpacing: "0.15em",
                        textTransform: "uppercase",
                        color: "var(--color-brown-warm)",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {label}
                    </p>
                    <p
                      style={{
                        fontFamily: "var(--font-inter)",
                        fontSize: "0.9375rem",
                        color: "var(--color-brown-deep)",
                      }}
                    >
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <PropertyMap
              coordinates={{ lat: 14.7508, lng: -17.5236 }}
              height="320px"
              zoom={13}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
