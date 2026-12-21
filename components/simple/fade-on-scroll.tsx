"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useTheme } from "next-themes";

interface FadeOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "p" | "h2" | "h3" | "h4" | "span";
  colorShift?: boolean;
  tone?: "primary" | "secondary";
}

function ScrollWord({
  word,
  progress,
  range,
  tone,
  isDark,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  tone: "primary" | "secondary";
  isDark: boolean;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  const targetColor =
    tone === "secondary"
      ? isDark
        ? "#a1a1aa"
        : "#52525b"
      : isDark
        ? "#f4f4f6"
        : "#111111";

  const color = useTransform(
    progress,
    range,
    ["rgba(113, 113, 122, 0.36)", targetColor],
  );

  return (
    <motion.span style={{ opacity, color }} className="inline-block">
      {word}
    </motion.span>
  );
}

export function FadeOnScroll({
  children,
  className = "",
  delay = 0,
  y = 14,
  as = "div",
  colorShift = true,
  tone = "primary",
}: FadeOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.94", "end 0.56"],
  });

  const scrollOpacity = useTransform(scrollYProgress, [0, 1], [0.24, 1]);
  const startColor = "rgba(113, 113, 122, 0.45)";
  const endColor =
    tone === "secondary"
      ? isDark
        ? "#a1a1aa"
        : "#52525b"
      : isDark
        ? "#f4f4f6"
        : "#111111";

  const scrollColor = useTransform(scrollYProgress, [0, 1], [startColor, endColor]);

  const Component = motion[as] as typeof motion.div;

  if (colorShift && typeof children === "string") {
    const words = children.trim().split(/\s+/);
    return (
      <Component
        ref={ref}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
        className={`flex flex-wrap gap-x-[0.26em] ${className}`}
      >
        {words.map((w, idx) => {
          const start = (idx / Math.max(1, words.length)) * 0.72;
          const end = Math.min(1, start + 0.28);
          return (
            <ScrollWord
              key={`${w}-${idx}`}
              word={w}
              progress={scrollYProgress}
              range={[start, end]}
              tone={tone}
              isDark={isDark}
            />
          );
        })}
      </Component>
    );
  }

  return (
    <Component
      ref={ref}
      initial={{ opacity: 0, y, filter: "blur(3px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={
        colorShift
          ? {
              opacity: scrollOpacity,
              color: scrollColor,
            }
          : undefined
      }
      className={className}
    >
      {children}
    </Component>
  );
}
