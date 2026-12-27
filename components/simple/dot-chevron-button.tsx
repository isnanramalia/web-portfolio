"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface DotChevronButtonProps {
  label: string;
  mobileLabel?: string;
  href?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  className?: string;
  size?: "sm" | "md" | "nav";
}

/** 5-dot right chevron (`>`) rendered cleanly in SVG */
function DotChevron({ className }: { className?: string }) {
  return (
    <svg
      width="10"
      height="12"
      viewBox="0 0 11 13"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle cx="2.5" cy="2" r="1.15" />
      <circle cx="5.5" cy="4.25" r="1.15" />
      <circle cx="8.5" cy="6.5" r="1.15" />
      <circle cx="5.5" cy="8.75" r="1.15" />
      <circle cx="2.5" cy="11" r="1.15" />
    </svg>
  );
}

const CASCADE_OPACITIES = [1, 0.82, 0.64, 0.46, 0.3, 0.16];

/**
 * Interactive pill button with a concentric left dot-chevron badge that wipes
 * evenly across the interior on hover/:focus-visible.
 */
export function DotChevronButton({
  label,
  mobileLabel,
  href,
  onClick,
  onMouseEnter,
  className = "",
  size = "md",
}: DotChevronButtonProps) {
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Uniform 4px inset on all 4 sides keeps the circular badge perfectly concentric
  const isNav = size === "nav";
  const isSm = size === "sm";
  const heightStyle = isNav ? "var(--nav-h, 56px)" : isSm ? 46 : 42;
  const insetPx = 4;
  const badgeStyle = isNav
    ? "calc(var(--nav-h, 56px) - 8px)"
    : isSm
      ? 38
      : 34;
  const labelPaddingClass = isNav
    ? "pl-[56px] pr-5 text-[13px] sm:text-[13.5px]"
    : isSm
      ? "pl-[50px] pr-5 text-[12.5px] sm:text-[13.5px]"
      : "pl-[48px] pr-5 text-[13px]";

  const innerContent = (
    <span
      onPointerEnter={() => {
        setActive(true);
        onMouseEnter?.();
      }}
      onPointerLeave={() => setActive(false)}
      style={{ height: heightStyle }}
      className={`group relative inline-flex items-center justify-center rounded-full bg-[#111111] shrink-0 overflow-hidden select-none whitespace-nowrap shadow-[0_6px_20px_-8px_rgba(0,0,0,0.28)] ${className}`}
    >
      {/* Concentric expanding off-white interior wipe (uniform 4px dark border frame) */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{
          width: active ? `calc(100% - ${insetPx * 2}px)` : badgeStyle,
        }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
        }
        style={{
          left: insetPx,
          top: insetPx,
          bottom: insetPx,
        }}
        className="absolute rounded-full bg-[#F3F3F3] pointer-events-none flex items-center overflow-hidden"
      >
        {/* Resting single 5-dot chevron centered inside the circular badge */}
        <motion.span
          initial={false}
          animate={{ opacity: active ? 0 : 1, x: active ? -4 : 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.16 }}
          style={{ width: badgeStyle, height: badgeStyle }}
          className="absolute left-0 top-0 flex items-center justify-center text-[#111111]"
        >
          <DotChevron />
        </motion.span>

        {/* Hovered cascading row of 6 dot-chevrons with progressive opacity + wave */}
        <span
          className="flex items-center justify-between w-full px-3.5"
          aria-hidden="true"
        >
          {CASCADE_OPACITIES.map((baseOp, idx) => (
            <motion.span
              key={idx}
              initial={false}
              animate={
                active
                  ? reducedMotion
                    ? { opacity: baseOp, x: 0 }
                    : {
                        opacity: [baseOp * 0.65, baseOp, baseOp * 0.65],
                        x: [0, 1.5, 0],
                      }
                  : { opacity: 0, x: -6 }
              }
              transition={
                active && !reducedMotion
                  ? {
                      duration: 1.05,
                      delay: 0.08 + idx * 0.06,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
                  : { duration: reducedMotion ? 0 : 0.16 }
              }
              className="text-[#111111] shrink-0"
            >
              <DotChevron />
            </motion.span>
          ))}
        </span>
      </motion.span>

      {/* Label text (fixed layout footprint so width never shifts on hover) */}
      <motion.span
        initial={false}
        animate={{
          opacity: active ? 0 : 1,
          x: active ? 8 : 0,
        }}
        transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
        className={`relative z-10 font-medium text-white leading-none ${labelPaddingClass}`}
      >
        {mobileLabel ? (
          <>
            <span className="sm:hidden">{mobileLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </>
        ) : (
          label
        )}
      </motion.span>
    </span>
  );

  const handleFocus = () => setActive(true);
  const handleBlur = () => setActive(false);

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="inline-flex rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className="inline-flex rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)]"
    >
      {innerContent}
    </button>
  );
}
