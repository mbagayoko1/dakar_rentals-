"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BedDouble,
  Bath,
  Maximize2,
  Car,
  Sofa,
  Waves,
  MapPin,
  Check,
  Phone,
  Calendar,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PropertyGallery from "@/components/PropertyGallery";
import PropertyCard from "@/components/PropertyCard";
import PropertyMap from "@/components/PropertyMap";
import RevealText from "@/components/RevealText";
import { useLang } from "@/context/LanguageContext";
import { formatXOFMonthly } from "@/lib/constants";
import type { Property } from "@/data/properties";

interface Props {
  property: Property;
  related: Property[];
}

export default function PropertyDetailClient({ property, related }: Props) {
  const { t } = useLang();
  const [dialogOpen, setDialogOpen] = useState(false);

  const specs = [
    ...(property.bedrooms > 0
      ? [{ icon: BedDouble, label: t("Chambres", "Bedrooms"), value: property.bedrooms }]
      : []),
    { icon: Bath, label: t("Salles de bain", "Bathrooms"), value: property.bathrooms },
    { icon: Maximize2, label: "Surface", value: `${property.surfaceSqm} m²` },
    ...(property.parking
      ? [{ icon: Car, label: "Parking", value: t("Inclus", "Included") }]
      : []),
    ...(property.furnished
      ? [{ icon: Sofa, label: t("Meublé", "Furnished"), value: t("Oui", "Yes") }]
      : []),
    ...(property.pool
      ? [{ icon: Waves, label: "Piscine", value: t("Incluse", "Included") }]
      : []),
  ];

  return (
    <div
      className="pt-20"
      style={{ backgroundColor: "var(--color-ivory)" }}
    >
      {/* Gallery */}
      <PropertyGallery images={property.images} title={t(property.title.fr, property.title.en)} />

      {/* Content */}
      <div className="container-site py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Main */}
          <div className="lg:col-span-7">
            {/* Header */}
            <div className="mb-2">
              <p
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "var(--color-brown-warm)",
                  marginBottom: "0.75rem",
                }}
              >
                {property.neighborhood}
                {property.city !== "Dakar" ? ` · ${property.city}` : ""} ·{" "}
                {property.reference}
              </p>
              <RevealText
                as="h1"
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)",
                  fontWeight: 300,
                  letterSpacing: "-0.02em",
                  color: "var(--color-blue-ink)",
                  lineHeight: 1.1,
                }}
              >
                {t(property.title.fr, property.title.en)}
              </RevealText>
            </div>

            {/* Specs */}
            <div
              className="grid grid-cols-3 sm:grid-cols-6 gap-4 py-8 border-y my-10"
              style={{ borderColor: "var(--color-bone)" }}
            >
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="text-center">
                  <Icon
                    size={18}
                    className="mx-auto mb-2"
                    style={{ color: "var(--color-brown-warm)" }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.9rem",
                      color: "var(--color-brown-deep)",
                      fontWeight: 500,
                    }}
                  >
                    {value}
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.6rem",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: "var(--color-brown-warm)",
                      marginTop: "0.2rem",
                    }}
                  >
                    {label}
                  </p>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="max-w-[65ch]">
              <h2
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "1.375rem",
                  fontWeight: 300,
                  color: "var(--color-brown-deep)",
                  marginBottom: "1rem",
                }}
              >
                {t("Description", "Description")}
              </h2>
              <p
                className="leading-relaxed"
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "1.0625rem",
                  color: "var(--color-brown-warm)",
                }}
              >
                {t(property.description.fr, property.description.en)}
              </p>
            </div>

            {/* Amenities */}
            <div className="mt-12">
              <h2
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "1.375rem",
                  fontWeight: 300,
                  color: "var(--color-brown-deep)",
                  marginBottom: "1.25rem",
                }}
              >
                {t("Équipements & services", "Amenities & services")}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-3">
                    <Check
                      size={13}
                      style={{ color: "var(--color-brown-soft)", flexShrink: 0 }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-inter)",
                        fontSize: "0.9375rem",
                        color: "var(--color-brown-deep)",
                      }}
                    >
                      {amenity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="mt-14">
              <h2
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "1.375rem",
                  fontWeight: 300,
                  color: "var(--color-brown-deep)",
                  marginBottom: "1.25rem",
                }}
              >
                {t("Localisation", "Location")}
              </h2>
              <div className="flex items-center gap-2 mb-4">
                <MapPin size={13} style={{ color: "var(--color-brown-warm)" }} />
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    color: "var(--color-brown-warm)",
                    letterSpacing: "0.05em",
                  }}
                >
                  {property.neighborhood}, {property.city}
                </span>
              </div>
              <PropertyMap coordinates={property.coordinates} height="360px" zoom={14} />
            </div>
          </div>

          {/* Sticky Aside */}
          <div className="lg:col-span-5">
            <div
              className="sticky top-28 p-8 border"
              style={{
                backgroundColor: "var(--color-white-pure)",
                borderColor: "var(--color-bone)",
                borderRadius: "2px",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "var(--color-brown-warm)",
                  marginBottom: "0.75rem",
                }}
              >
                {t("Loyer mensuel", "Monthly rent")}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: "2rem",
                  fontWeight: 300,
                  color: "var(--color-blue-ink)",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.1,
                }}
              >
                {formatXOFMonthly(property.priceMonthly)}
              </p>

              <div
                className="my-6 pt-6 border-t space-y-3"
                style={{ borderColor: "var(--color-bone)" }}
              >
                {specs.slice(0, 3).map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span
                      style={{
                        fontFamily: "var(--font-inter)",
                        fontSize: "0.875rem",
                        color: "var(--color-brown-warm)",
                      }}
                    >
                      {label}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.875rem",
                        color: "var(--color-brown-deep)",
                        fontWeight: 500,
                      }}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setDialogOpen(true)}
                className="w-full py-4 text-sm font-medium transition-opacity hover:opacity-80 flex items-center justify-center gap-2"
                style={{
                  backgroundColor: "var(--color-blue-ink)",
                  color: "var(--color-ivory)",
                  fontFamily: "var(--font-inter)",
                  letterSpacing: "0.02em",
                  borderRadius: "2px",
                }}
              >
                <Calendar size={14} />
                {t("Demander une visite", "Request a visit")}
              </button>

              <a
                href="tel:+221338670000"
                className="w-full mt-3 py-4 text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-70"
                style={{
                  border: "1px solid var(--color-bone)",
                  color: "var(--color-brown-deep)",
                  fontFamily: "var(--font-inter)",
                  borderRadius: "2px",
                }}
              >
                <Phone size={14} />
                +221 33 867 00 00
              </a>

              {property.available && (
                <div className="mt-4 flex items-center gap-2 justify-center">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "#22c55e" }}
                  />
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.65rem",
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      color: "var(--color-brown-warm)",
                    }}
                  >
                    {t("Disponible immédiatement", "Available immediately")}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div
          className="py-24 border-t"
          style={{
            borderColor: "var(--color-bone)",
            backgroundColor: "var(--color-ivory)",
          }}
        >
          <div className="container-site">
            <h2
              className="mb-12"
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
                fontWeight: 300,
                letterSpacing: "-0.02em",
                color: "var(--color-blue-ink)",
              }}
            >
              {t("Biens similaires", "Similar listings")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {related.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Visit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle
              style={{
                fontFamily: "var(--font-fraunces)",
                fontSize: "1.5rem",
                fontWeight: 300,
                color: "var(--color-brown-deep)",
              }}
            >
              {t("Demander une visite", "Request a visit")}
            </DialogTitle>
          </DialogHeader>
          <VisitForm propertyRef={property.reference} onClose={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VisitForm({ propertyRef, onClose }: { propertyRef: string; onClose: () => void }) {
  const { t } = useLang();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(onClose, 2000);
  };

  if (submitted) {
    return (
      <div className="py-8 text-center">
        <Check size={32} className="mx-auto mb-4" style={{ color: "var(--color-brown-soft)" }} />
        <p style={{ fontFamily: "var(--font-fraunces)", fontSize: "1.125rem", color: "var(--color-brown-deep)" }}>
          {t("Demande envoyée !", "Request sent!")}
        </p>
      </div>
    );
  }

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.75rem 1rem",
    border: "1px solid var(--color-bone)",
    backgroundColor: "transparent",
    fontFamily: "var(--font-inter)",
    fontSize: "0.9375rem",
    color: "var(--color-brown-deep)",
    borderRadius: "2px",
    outline: "none",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
      <input type="hidden" value={propertyRef} />
      <input style={fieldStyle} type="text" placeholder={t("Votre nom", "Your name")} required />
      <input style={fieldStyle} type="email" placeholder={t("Votre email", "Your email")} required />
      <input style={fieldStyle} type="tel" placeholder={t("Téléphone", "Phone number")} />
      <textarea
        style={{ ...fieldStyle, minHeight: 100, resize: "vertical" }}
        placeholder={t("Message (optionnel)", "Message (optional)")}
      />
      <button
        type="submit"
        className="w-full py-3.5 text-sm font-medium transition-opacity hover:opacity-80"
        style={{
          backgroundColor: "var(--color-blue-ink)",
          color: "var(--color-ivory)",
          fontFamily: "var(--font-inter)",
          borderRadius: "2px",
          letterSpacing: "0.02em",
        }}
      >
        {t("Envoyer ma demande", "Send request")}
      </button>
    </form>
  );
}
