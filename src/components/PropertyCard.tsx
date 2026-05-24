"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, BedDouble, Bath, Maximize2 } from "lucide-react";
import type { Property } from "@/data/properties";
import { formatXOFMonthly } from "@/lib/constants";
import { useFavorites } from "@/context/FavoritesContext";
import { useLang } from "@/context/LanguageContext";

interface PropertyCardProps {
  property: Property;
  size?: "small" | "large";
  index?: number;
}

export default function PropertyCard({
  property,
  size = "small",
  index = 0,
}: PropertyCardProps) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { t } = useLang();
  const fav = isFavorite(property.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.7,
        ease: [0.65, 0.05, 0.36, 1],
        delay: index * 0.08,
      }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link href={`/proprietes/${property.slug}`} className="block">
        {/* Image */}
        <div
          className="overflow-hidden relative"
          style={{
            height: size === "large" ? 480 : 280,
            backgroundColor: "var(--color-bone)",
          }}
        >
          <Image
            src={property.images[0]}
            alt={t(property.title.fr, property.title.en)}
            fill
            sizes={size === "large" ? "(max-width: 768px) 100vw, 60vw" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Type badge */}
          <div className="absolute top-4 left-4 z-10">
            <span
              className="px-3 py-1 text-xs uppercase tracking-widest"
              style={{
                fontFamily: "var(--font-mono)",
                backgroundColor: "var(--color-ivory)",
                color: "var(--color-brown-deep)",
                borderRadius: "2px",
              }}
            >
              {property.type === "villa"
                ? "Villa"
                : property.type === "apartment"
                  ? "Appartement"
                  : property.type === "studio"
                    ? "Studio"
                    : "Bureau"}
            </span>
          </div>

          {/* Favorite */}
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(property.id);
            }}
            className="absolute top-4 right-4 z-10 p-2 rounded-full transition-all duration-200 hover:scale-110"
            style={{
              backgroundColor: "rgba(245, 241, 234, 0.9)",
            }}
            aria-label={fav ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            <Heart
              size={14}
              fill={fav ? "var(--color-brown-rich)" : "none"}
              style={{ color: "var(--color-brown-rich)" }}
            />
          </button>

          {/* Price overlay — slides in on hover */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 p-4"
            style={{
              background:
                "linear-gradient(to top, rgba(42,24,16,0.8), transparent)",
            }}
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
          >
            <span
              className="text-base font-medium"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-ivory)",
              }}
            >
              {formatXOFMonthly(property.priceMonthly)}
            </span>
          </motion.div>
        </div>

        {/* Info */}
        <div className="pt-5 pb-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3
                className={`font-display leading-tight ${size === "large" ? "text-2xl" : "text-xl"}`}
                style={{
                  fontFamily: "var(--font-fraunces)",
                  color: "var(--color-brown-deep)",
                  fontWeight: 300,
                  letterSpacing: "-0.01em",
                }}
              >
                {t(property.title.fr, property.title.en)}
              </h3>
              <p
                className="text-sm mt-1"
                style={{ color: "var(--color-brown-warm)" }}
              >
                {property.neighborhood}
                {property.city !== "Dakar" ? ` · ${property.city}` : ""}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p
                className="text-sm font-medium"
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--color-blue-ink)",
                  letterSpacing: "-0.01em",
                }}
              >
                {formatXOFMonthly(property.priceMonthly)}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-5 mt-4 pt-4 border-t"
            style={{ borderColor: "var(--color-bone)" }}
          >
            {property.bedrooms > 0 && (
              <span
                className="flex items-center gap-1.5 text-xs"
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--color-brown-warm)",
                }}
              >
                <BedDouble size={12} />
                {property.bedrooms}
              </span>
            )}
            <span
              className="flex items-center gap-1.5 text-xs"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-warm)",
              }}
            >
              <Bath size={12} />
              {property.bathrooms}
            </span>
            <span
              className="flex items-center gap-1.5 text-xs"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-warm)",
              }}
            >
              <Maximize2 size={12} />
              {property.surfaceSqm} m²
            </span>
            <span
              className="ml-auto text-xs uppercase tracking-widest"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-soft)",
                letterSpacing: "0.1em",
              }}
            >
              {property.reference}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
