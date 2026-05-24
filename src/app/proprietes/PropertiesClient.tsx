"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PropertyCard from "@/components/PropertyCard";
import PropertyFilters from "@/components/PropertyFilters";
import PropertyMap from "@/components/PropertyMap";
import type { Property } from "@/data/properties";
import { useLang } from "@/context/LanguageContext";
import { motion } from "framer-motion";

function PropertiesInner({ properties }: { properties: Property[] }) {
  const { t } = useLang();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"grid" | "map">("grid");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...properties];

    const type = searchParams.get("type");
    if (type && type !== "all") {
      result = result.filter((p) => p.type === type);
    }

    const neighborhood = searchParams.get("neighborhood");
    if (neighborhood && neighborhood !== "all") {
      result = result.filter((p) => p.neighborhood === neighborhood);
    }

    const bedrooms = searchParams.get("bedrooms");
    if (bedrooms && bedrooms !== "all") {
      result = result.filter((p) => p.bedrooms >= Number(bedrooms));
    }

    const priceMax = searchParams.get("priceMax");
    if (priceMax) {
      result = result.filter((p) => p.priceMonthly <= Number(priceMax));
    }

    const furnished = searchParams.get("furnished");
    if (furnished === "true") {
      result = result.filter((p) => p.furnished);
    }

    const sort = searchParams.get("sort") || "recent";
    if (sort === "price-asc") {
      result.sort((a, b) => a.priceMonthly - b.priceMonthly);
    } else if (sort === "price-desc") {
      result.sort((a, b) => b.priceMonthly - a.priceMonthly);
    } else if (sort === "surface") {
      result.sort((a, b) => b.surfaceSqm - a.surfaceSqm);
    }

    return result;
  }, [searchParams]);

  return (
    <>
      <PropertyFilters view={view} onViewChange={setView} />

      <div className="min-h-screen pt-8 pb-32" style={{ backgroundColor: "var(--color-ivory)" }}>
        {/* Results count */}
        <div className="container-site mb-8">
          <p
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "var(--color-brown-warm)",
            }}
          >
            {filtered.length} {t("bien", "listing")}
            {filtered.length > 1 ? "s" : ""}{" "}
            {t("disponible", "available")}
            {filtered.length > 1 ? "s" : ""}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState />
        ) : view === "grid" ? (
          <div className="container-site">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((p, i) => (
                <PropertyCard key={p.id} property={p} index={i} />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-[calc(100vh-180px)]">
            {/* List */}
            <div
              className="w-full lg:w-[40%] overflow-y-auto px-6 lg:px-10 space-y-4 py-4"
              style={{ borderRight: "1px solid var(--color-bone)" }}
            >
              {filtered.map((p, i) => (
                <div
                  key={p.id}
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <PropertyCard property={p} index={i} />
                </div>
              ))}
            </div>
            {/* Map */}
            <div className="hidden lg:block flex-1">
              <PropertyMap
                properties={filtered}
                height="100%"
                hoveredId={hoveredId}
                zoom={12}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function EmptyState() {
  const { t } = useLang();
  return (
    <div className="container-site flex flex-col items-center justify-center py-40 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.65, 0.05, 0.36, 1] }}
      >
        <div className="shimmer w-24 h-24 rounded-full mx-auto mb-8" />
        <p
          style={{
            fontFamily: "var(--font-fraunces)",
            fontSize: "1.75rem",
            fontWeight: 300,
            color: "var(--color-brown-deep)",
            marginBottom: "0.75rem",
          }}
        >
          {t("Aucun résultat", "No results")}
        </p>
        <p
          style={{
            fontFamily: "var(--font-inter)",
            fontSize: "0.9375rem",
            color: "var(--color-brown-warm)",
          }}
        >
          {t(
            "Ajustez vos filtres pour voir plus de biens.",
            "Adjust your filters to see more listings."
          )}
        </p>
      </motion.div>
    </div>
  );
}

export default function PropertiesClient({ properties }: { properties: Property[] }) {
  return (
    <div className="pt-20">
      <Suspense fallback={<div className="shimmer h-16 w-full" />}>
        <PropertiesInner properties={properties} />
      </Suspense>
    </div>
  );
}
