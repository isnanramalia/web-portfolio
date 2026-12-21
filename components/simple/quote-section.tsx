"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useTheme } from "next-themes";

const QUOTE_TEXT =
  "Great work comes from genuine curiosity and caring deeply about the craft you build.";

export function SimpleQuoteSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Trigger typing cleanly when user actually arrives at the quote section
  const isInView = useInView(containerRef, { once: true, amount: 0.55 });
  const [typedLength, setTypedLength] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.94", "start 0.58"],
  });

  const scrollY = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.45, 0.88, 1]);
  const scrollColor = useTransform(
    scrollYProgress,
    [0, 1],
    ["rgba(113, 113, 122, 0.72)", isDark ? "#f4f4f6" : "#111111"],
  );

  useEffect(() => {
    if (!isInView) return;
    if (typedLength >= QUOTE_TEXT.length) return;

    const timer = setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= QUOTE_TEXT.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 24);

    return () => clearInterval(timer);
  }, [isInView, typedLength]);

  const done = typedLength >= QUOTE_TEXT.length;

  return (
    <section
      ref={containerRef}
      className="w-full border-t border-[var(--border-grid)] relative"
    >
      <div
        aria-hidden="true"
        className="max-w-[1260px] mx-auto arch-divider -mt-[1px] pointer-events-none"
      />
      <div className="pt-16 pb-10 sm:pt-24 sm:pb-12 px-5 sm:px-10 text-center overflow-hidden">
        <motion.div
          style={{
            y: scrollY,
            scale: scrollScale,
            opacity: scrollOpacity,
          }}
          className="max-w-[620px] mx-auto"
        >
          <motion.blockquote
            style={{ color: scrollColor }}
            className="font-hand text-[22px] sm:text-[26px] lg:text-[29px] leading-[1.38] min-h-[76px]"
          >
            &ldquo;{QUOTE_TEXT.slice(0, typedLength)}
            {!done ? (
              <span className="inline-block w-[2px] h-[0.9em] bg-current ml-1 align-middle animate-pulse" />
            ) : (
              <>&rdquo;</>
            )}
          </motion.blockquote>

          <motion.cite
            initial={{ opacity: 0, y: 6 }}
            animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="block not-italic font-hand text-[17px] sm:text-[19px] text-[var(--text-muted)] mt-2.5"
          >
            &mdash; Steve Jobs
          </motion.cite>
        </motion.div>
      </div>
    </section>
  );
}
