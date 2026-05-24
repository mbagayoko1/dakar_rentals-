"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

interface RevealTextProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  once?: boolean;
}

export default function RevealText({
  children,
  as: Tag = "p",
  className = "",
  style,
  delay = 0,
  once = true,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once, margin: "-50px" });

  const lines = children.split("\n");

  return (
    <Tag ref={ref as React.RefObject<HTMLElement & HTMLHeadingElement>} className={className} style={style}>
      {lines.map((line, lineIndex) => (
        <span key={lineIndex} className="clip-text-wrap">
          <motion.span
            style={{ display: "block" }}
            initial={{ y: "100%" }}
            animate={isInView ? { y: "0%" } : { y: "100%" }}
            transition={{
              duration: 0.8,
              ease: [0.65, 0.05, 0.36, 1],
              delay: delay + lineIndex * 0.06,
            }}
          >
            {line || " "}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
