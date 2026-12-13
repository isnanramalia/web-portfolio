"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";

const QUOTE_TEXT =
  "Great work comes from genuine curiosity and caring deeply about the craft you build.";

export function SimpleQuoteSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });
  const [typedLength, setTypedLength] = useState(0);

  // Continuous Scroll-Linked Motion on the Quote Section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "end 0.42"],
  });

  const scrollY = useTransform(scrollYProgress, [0, 1], [34, 0]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [0.22, 0.85, 1]);
  const scrollColor = useTransform(
    scrollYProgress,
    [0, 1],
    ["var(--text-muted)", "var(--text-primary)"],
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
    }, 18);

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
        className="max-w-[600px] mx-auto"
      >
        <motion.blockquote
          style={{ color: scrollColor }}
          className="font-hand text-[20px] sm:text-[24px] lg:text-[27px] leading-[1.38] min-h-[68px]"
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
