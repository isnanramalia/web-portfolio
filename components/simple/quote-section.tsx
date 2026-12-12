"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const QUOTE_TEXT =
  "Great work comes from genuine curiosity and caring deeply about the craft you build.";

export function SimpleQuoteSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.25 });
  const [typedLength, setTypedLength] = useState(0);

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
      className="w-full border-t border-[var(--border-grid)] pt-16 pb-10 sm:pt-24 sm:pb-12 px-5 sm:px-10 text-center"
    >
      <div className="max-w-[600px] mx-auto">
        <blockquote className="font-hand text-[20px] sm:text-[24px] lg:text-[27px] leading-[1.38] text-[var(--text-primary)] min-h-[68px]">
          &ldquo;{QUOTE_TEXT.slice(0, typedLength)}
          {!done ? (
            <span className="inline-block w-[2px] h-[0.9em] bg-current ml-1 align-middle animate-pulse" />
          ) : (
            <>&rdquo;</>
          )}
        </blockquote>

        <motion.cite
          initial={{ opacity: 0, y: 4 }}
          animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
          transition={{ duration: 0.35 }}
          className="block not-italic font-hand text-[17px] sm:text-[19px] text-[var(--text-muted)] mt-2.5"
        >
          &mdash; Steve Jobs
        </motion.cite>
      </div>
    </section>
  );
}
