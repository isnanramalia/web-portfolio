"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playSound } from "@/lib/sound";

interface HoldWaveButtonProps {
  label?: string;
  holdingLabel?: string;
  targetId?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Press-and-hold pill button with a rising soft pastel-blue liquid wave fill.
 * - Crossfades "About me" -> "Keep holding" with fixed width (zero layout shift).
 * - Drains smoothly back to the idle bottom wave on early release.
 * - Supports pointer, touch, and keyboard hold (Space / Enter).
 * - Respects prefers-reduced-motion.
 */
export function HoldWaveButton({
  label = "About me",
  holdingLabel = "Keep holding",
  targetId = "about",
  durationMs = 1300,
  className = "",
}: HoldWaveButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0); // 0 -> 1
  const [reducedMotion, setReducedMotion] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const startProgressRef = useRef<number>(0);
  const completedRef = useRef(false);
  const isHoldingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerNavigation = useCallback(() => {
    playSound("success");
    if (typeof window !== "undefined") {
      const nextUrl = `${window.location.pathname}#${targetId}`;
      window.history.replaceState(null, "", nextUrl);
    }
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  }, [targetId]);

  const startHold = useCallback(() => {
    if (isHoldingRef.current) return;
    if (reducedMotion) {
      triggerNavigation();
      return;
    }
    completedRef.current = false;
    isHoldingRef.current = true;
    setHolding(true);
    playSound("click");
    stopLoop();

    startTimeRef.current = performance.now();
    startProgressRef.current = progress;

    const tick = (now: number) => {
      if (!isHoldingRef.current) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, startProgressRef.current + elapsed / durationMs);
      setProgress(next);

      if (next >= 1) {
        isHoldingRef.current = false;
        completedRef.current = true;
        setHolding(false);
        triggerNavigation();
        // Gently drain back after navigation begins
        window.setTimeout(() => {
          setProgress(0);
        }, 320);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [durationMs, progress, reducedMotion, stopLoop, triggerNavigation]);

  const releaseHold = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    setHolding(false);
    stopLoop();

    if (completedRef.current) return;

    // Smoothly drain back to 0 on early release
    const drainStart = performance.now();
    const drainFrom = progress;
    const drainDuration = Math.max(180, drainFrom * 420);

    const drainTick = (now: number) => {
      const t = Math.min(1, (now - drainStart) / drainDuration);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const next = drainFrom * (1 - eased);
      setProgress(next);
      if (t < 1 && !isHoldingRef.current) {
        rafRef.current = requestAnimationFrame(drainTick);
      }
    };

    rafRef.current = requestAnimationFrame(drainTick);
  }, [progress, stopLoop]);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      releaseHold();
    }
  };

  // Subtle idle sky-blue water hint at bottom (~6%), rises smoothly to 118% on hold
  const fillPercent = 6 + progress * 112;

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={releaseHold}
      onPointerLeave={releaseHold}
      onPointerCancel={releaseHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      aria-label={`${label} (press and hold to scroll)`}
      title="Press & hold to jump to About me"
      className={`relative inline-flex items-center justify-center rounded-full bg-white/90 border border-black/10 text-[#111111] px-5 sm:px-6 py-3 min-w-[138px] text-[13.5px] sm:text-[14px] font-medium overflow-hidden select-none touch-action-none shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:border-black/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)] ${className}`}
      style={{ touchAction: "none" }}
    >
      {/* Rising soft pastel-blue liquid wave layer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 transition-[height] duration-75 ease-linear"
        style={{ height: `${fillPercent}%` }}
      >
        {/* Crest SVG wave gently undulating horizontally */}
        <motion.svg
          viewBox="0 0 240 24"
          preserveAspectRatio="none"
          className="absolute -top-[10px] left-0 w-[200%] h-[14px]"
          animate={
            reducedMotion
              ? { x: "0%" }
              : { x: ["0%", "-50%"] }
          }
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: holding ? 1.8 : 4.6,
                  repeat: Infinity,
                  ease: "linear",
                }
          }
        >
          <path
            d="M0 12 Q 30 2, 60 12 T 120 12 T 180 12 T 240 12 L 240 24 L 0 24 Z"
            fill="rgba(186, 230, 253, 0.56)"
          />
        </motion.svg>

        {/* Liquid body fill matching the soft sky blue of Hero */}
        <span
          className="block w-full h-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(186, 230, 253, 0.56) 0%, rgba(125, 211, 252, 0.68) 100%)",
          }}
        />
      </span>

      {/* Crossfading fixed-width label */}
      <span className="relative z-10 inline-flex items-center justify-center w-full whitespace-nowrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={holding ? "holding" : "rest"}
            initial={{ opacity: 0, y: holding ? 4 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: holding ? -4 : 4 }}
            transition={{ duration: reducedMotion ? 0 : 0.14, ease: "easeOut" }}
          >
            {holding ? holdingLabel : label}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
