"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";

interface RevealImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  className?: string;
  priority?: boolean;
  delay?: number;
}

export default function RevealImage({
  src,
  alt,
  width,
  height,
  fill,
  sizes,
  className = "",
  priority = false,
  delay = 0,
}: RevealImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} className={`img-reveal-container ${className}`} style={{ position: "relative" }}>
      {fill ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes || "100vw"}
          className="object-cover"
          priority={priority}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          width={width || 800}
          height={height || 600}
          sizes={sizes}
          className="object-cover w-full h-full"
          priority={priority}
        />
      )}

      {/* Reveal overlay */}
      <motion.div
        className="absolute inset-0 z-10"
        style={{ backgroundColor: "var(--color-brown-soft)", transformOrigin: "left" }}
        initial={{ scaleX: 1 }}
        animate={isInView ? { scaleX: 0 } : { scaleX: 1 }}
        transition={{
          duration: 0.9,
          ease: [0.65, 0.05, 0.36, 1],
          delay,
        }}
      />
    </div>
  );
}
