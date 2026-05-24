"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Loader() {
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = sessionStorage.getItem("dakar_loader_seen");
    if (seen) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sessionStorage.setItem("dakar_loader_seen", "1");
      return;
    }

    setVisible(true);
    let n = 0;
    intervalRef.current = setInterval(() => {
      n += Math.ceil(Math.random() * 8);
      if (n >= 100) {
        n = 100;
        clearInterval(intervalRef.current!);
        setTimeout(() => {
          setLeaving(true);
          setTimeout(() => {
            setVisible(false);
            sessionStorage.setItem("dakar_loader_seen", "1");
          }, 900);
        }, 300);
      }
      setCount(n);
    }, 40);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center"
          style={{ backgroundColor: "var(--color-ivory)" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1] }}
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.65, 0.05, 0.36, 1] }}
            className="font-display text-5xl md:text-7xl text-center"
            style={{
              fontFamily: "var(--font-fraunces), serif",
              color: "var(--color-blue-ink)",
              fontWeight: 300,
              letterSpacing: "-0.02em",
            }}
          >
            DaKar Rentals
          </motion.h1>

          <div className="mt-16 relative w-64">
            <div
              className="h-px w-full"
              style={{ backgroundColor: "var(--color-bone)" }}
            />
            <motion.div
              className="h-px absolute top-0 left-0"
              style={{ backgroundColor: "var(--color-brown-soft)" }}
              animate={{ width: `${count}%` }}
              transition={{ duration: 0.1, ease: "linear" }}
            />
          </div>

          <span
            className="mt-4 tabular-nums text-sm"
            style={{
              fontFamily: "var(--font-mono), monospace",
              color: "var(--color-brown-warm)",
              letterSpacing: "0.2em",
            }}
          >
            {String(count).padStart(3, "0")}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
