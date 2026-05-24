"use client";

import { useState, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export default function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const openLightbox = (i: number) => {
    setLightboxIndex(i);
    setLightboxOpen(true);
  };

  return (
    <>
      {/* Hero image */}
      <div
        className="relative cursor-pointer group"
        style={{ height: 560 }}
        onClick={() => openLightbox(0)}
      >
        <Image
          src={images[0]}
          alt={title}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        <button
          className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "rgba(245,241,234,0.95)",
            color: "var(--color-brown-deep)",
            borderRadius: "2px",
          }}
        >
          <Expand size={12} />
          {images.length} {images.length > 1 ? "photos" : "photo"}
        </button>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 mt-2">
          {images.slice(1, 5).map((img, i) => (
            <div
              key={i}
              className="relative cursor-pointer overflow-hidden"
              style={{ height: 120 }}
              onClick={() => openLightbox(i + 1)}
            >
              <Image
                src={img}
                alt={`${title} — vue ${i + 2}`}
                fill
                sizes="25vw"
                className="object-cover hover:scale-105 transition-transform duration-500"
              />
              {i === 3 && images.length > 5 && (
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backgroundColor: "rgba(42,24,16,0.6)" }}
                >
                  <span
                    className="text-sm font-medium"
                    style={{
                      color: "var(--color-ivory)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    +{images.length - 5}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="lightbox"
            className="fixed inset-0 z-[9000] flex items-center justify-center"
            style={{ backgroundColor: "rgba(42,24,16,0.96)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 p-3 rounded-full"
              style={{
                backgroundColor: "rgba(245,241,234,0.1)",
                color: "var(--color-ivory)",
              }}
              aria-label="Fermer"
            >
              <X size={20} />
            </button>

            <div className="overflow-hidden w-full max-w-5xl px-16" ref={emblaRef}>
              <div className="flex">
                {images.map((img, i) => (
                  <div
                    key={i}
                    className="relative flex-[0_0_100%]"
                    style={{ height: "75vh" }}
                  >
                    <Image
                      src={img}
                      alt={`${title} — ${i + 1}`}
                      fill
                      sizes="90vw"
                      className="object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={scrollPrev}
              className="absolute left-6 p-3 rounded-full transition-opacity hover:opacity-70"
              style={{
                backgroundColor: "rgba(245,241,234,0.1)",
                color: "var(--color-ivory)",
              }}
              aria-label="Image précédente"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-6 p-3 rounded-full transition-opacity hover:opacity-70"
              style={{
                backgroundColor: "rgba(245,241,234,0.1)",
                color: "var(--color-ivory)",
              }}
              aria-label="Image suivante"
            >
              <ChevronRight size={24} />
            </button>

            <div
              className="absolute bottom-6 text-sm"
              style={{
                fontFamily: "var(--font-mono)",
                color: "rgba(245,241,234,0.5)",
                letterSpacing: "0.1em",
              }}
            >
              {lightboxIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
