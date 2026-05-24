"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LayoutGrid, Map } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { NEIGHBORHOODS } from "@/lib/constants";

const TYPES = [
  { value: "all", fr: "Tous les types", en: "All types" },
  { value: "villa", fr: "Villa", en: "Villa" },
  { value: "apartment", fr: "Appartement", en: "Apartment" },
  { value: "studio", fr: "Studio", en: "Studio" },
  { value: "office", fr: "Bureau", en: "Office" },
];

const BEDROOMS = [
  { value: "all", fr: "Chambres", en: "Bedrooms" },
  { value: "1", fr: "1+", en: "1+" },
  { value: "2", fr: "2+", en: "2+" },
  { value: "3", fr: "3+", en: "3+" },
  { value: "4", fr: "4+", en: "4+" },
];

const SORT_OPTIONS = [
  { value: "recent", fr: "Récent", en: "Recent" },
  { value: "price-asc", fr: "Prix ↑", en: "Price ↑" },
  { value: "price-desc", fr: "Prix ↓", en: "Price ↓" },
  { value: "surface", fr: "Surface", en: "Area" },
];

interface PropertyFiltersProps {
  view: "grid" | "map";
  onViewChange: (v: "grid" | "map") => void;
}

export default function PropertyFilters({
  view,
  onViewChange,
}: PropertyFiltersProps) {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value || value === "all" || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      router.push(`/proprietes?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const priceMax = Number(searchParams.get("priceMax") || 5000000);
  const furnished = searchParams.get("furnished") === "true";

  return (
    <div
      className="sticky top-20 z-50 border-b"
      style={{
        backgroundColor: "var(--color-ivory)",
        borderColor: "var(--color-bone)",
      }}
    >
      <div className="container-site">
        <div className="flex flex-wrap items-center gap-4 py-4">
          {/* Type */}
          <Select
            value={searchParams.get("type") || "all"}
            onValueChange={(v) => updateParam("type", v)}
          >
            <SelectTrigger
              className="w-44 border-0 bg-transparent text-sm shadow-none"
              style={{ color: "var(--color-brown-deep)" }}
            >
              <SelectValue placeholder={t("Type de bien", "Property type")} />
            </SelectTrigger>
            <SelectContent>
              {TYPES.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.fr, opt.en)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div
            className="w-px h-6 hidden sm:block"
            style={{ backgroundColor: "var(--color-bone)" }}
          />

          {/* Neighborhood */}
          <Select
            value={searchParams.get("neighborhood") || "all"}
            onValueChange={(v) => updateParam("neighborhood", v)}
          >
            <SelectTrigger
              className="w-44 border-0 bg-transparent text-sm shadow-none"
              style={{ color: "var(--color-brown-deep)" }}
            >
              <SelectValue placeholder={t("Quartier", "Neighborhood")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tous les quartiers", "All neighborhoods")}</SelectItem>
              {NEIGHBORHOODS.map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div
            className="w-px h-6 hidden sm:block"
            style={{ backgroundColor: "var(--color-bone)" }}
          />

          {/* Bedrooms */}
          <Select
            value={searchParams.get("bedrooms") || "all"}
            onValueChange={(v) => updateParam("bedrooms", v)}
          >
            <SelectTrigger
              className="w-32 border-0 bg-transparent text-sm shadow-none"
              style={{ color: "var(--color-brown-deep)" }}
            >
              <SelectValue placeholder={t("Chambres", "Bedrooms")} />
            </SelectTrigger>
            <SelectContent>
              {BEDROOMS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.fr, opt.en)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div
            className="w-px h-6 hidden sm:block"
            style={{ backgroundColor: "var(--color-bone)" }}
          />

          {/* Price range */}
          <div className="flex items-center gap-3 min-w-[200px]">
            <span
              className="text-xs whitespace-nowrap"
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-brown-warm)",
              }}
            >
              {t("Jusqu'à", "Up to")} {(priceMax / 1000000).toFixed(1)}M
            </span>
            <Slider
              min={300000}
              max={5000000}
              step={100000}
              value={[priceMax]}
              onValueChange={(vals) => {
                const arr = Array.isArray(vals) ? vals : [vals as number];
                updateParam("priceMax", String(arr[0]));
              }}
              className="w-28"
            />
          </div>

          <div
            className="w-px h-6 hidden sm:block"
            style={{ backgroundColor: "var(--color-bone)" }}
          />

          {/* Furnished */}
          <button
            onClick={() => updateParam("furnished", furnished ? "" : "true")}
            className="text-sm px-3 py-1.5 transition-all duration-200"
            style={{
              borderRadius: "2px",
              backgroundColor: furnished ? "var(--color-blue-ink)" : "transparent",
              color: furnished ? "var(--color-ivory)" : "var(--color-brown-warm)",
              border: `1px solid ${furnished ? "var(--color-blue-ink)" : "var(--color-bone)"}`,
              fontFamily: "var(--font-inter)",
              fontSize: "0.8125rem",
            }}
          >
            {t("Meublé", "Furnished")}
          </button>

          {/* Sort */}
          <div className="ml-auto flex items-center gap-3">
            <Select
              value={searchParams.get("sort") || "recent"}
              onValueChange={(v) => updateParam("sort", v)}
            >
              <SelectTrigger
                className="w-32 border-0 bg-transparent text-sm shadow-none"
                style={{ color: "var(--color-brown-deep)" }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {t(opt.fr, opt.en)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* View toggle */}
            <div
              className="flex items-center border"
              style={{ borderColor: "var(--color-bone)", borderRadius: "2px" }}
            >
              <button
                onClick={() => onViewChange("grid")}
                className="p-2 transition-colors"
                style={{
                  backgroundColor:
                    view === "grid" ? "var(--color-blue-ink)" : "transparent",
                  color:
                    view === "grid"
                      ? "var(--color-ivory)"
                      : "var(--color-brown-warm)",
                }}
                aria-label="Vue grille"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => onViewChange("map")}
                className="p-2 transition-colors"
                style={{
                  backgroundColor:
                    view === "map" ? "var(--color-blue-ink)" : "transparent",
                  color:
                    view === "map"
                      ? "var(--color-ivory)"
                      : "var(--color-brown-warm)",
                }}
                aria-label="Vue carte"
              >
                <Map size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
