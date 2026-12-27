"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playSound } from "@/lib/sound";

const PAW_COUNT = 13;
const TOP_BOUND = 104;
const BOTTOM_OFFSET = 88;

const SECTION_LABELS = [
  { id: "home", label: "Home" },
  { id: "bento", label: "Craft & QA" },
  { id: "works", label: "Works" },
  { id: "experiments", label: "Playground" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "footer", label: "Contact" },
];

function PawIcon({ className }: { className?: string }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="12" cy="15.6" rx="5.1" ry="4.1" />
      <circle cx="6.9" cy="9.2" r="2.0" />
      <circle cx="12" cy="7.2" r="2.15" />
      <circle cx="17.1" cy="9.2" r="2.0" />
    </svg>
  );
}

/**
 * Scroll indicator integrated with Boo Cat's vertical right-edge walking path.
 * Renders alternating left/right paw prints that trail behind Boo's scroll position.
 * Completely hidden while in the Hero section.
 */
export function FloatingGlassScrollbar() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [sectionRanges, setSectionRanges] = useState<
    Array<{ label: string; ratio: number }>
  >([]);
  const rafRef = useRef<number | null>(null);

  const pawStops = useMemo(
    () =>
      Array.from({ length: PAW_COUNT }, (_, i) => {
        const ratio = i / (PAW_COUNT - 1);
        const side = i % 2 === 0 ? -1 : 1;
        // Alternating slight inward/outward tilt mimicking a real cat gait
        const rotate = 180 + side * 12;
        return { index: i, ratio, side, rotate };
      }),
    [],
  );

  const updateMetrics = useCallback(() => {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    const maxScroll = Math.max(1, docHeight - vh);

    setProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

    const heroEl = document.getElementById("home");
    const heroThreshold = heroEl
      ? Math.max(heroEl.offsetHeight * 0.65, vh * 0.55)
      : vh * 0.65;
    const watermarkEl = document.querySelector('[data-boo-hide-zone="watermark"]');
    const overWatermark = watermarkEl
      ? watermarkEl.getBoundingClientRect().top < vh - 40
      : false;
    setVisible(scrollY > heroThreshold && !overWatermark);

    const ranges: Array<{ label: string; ratio: number }> = [];
    for (const s of SECTION_LABELS) {
      const el = document.getElementById(s.id);
      if (el) {
        const top = el.getBoundingClientRect().top + scrollY;
        ranges.push({
          label: s.label,
          ratio: Math.min(1, Math.max(0, top / maxScroll)),
        });
      }
    }
    setSectionRanges(ranges);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updateMetrics();
      });
    };

    updateMetrics();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateMetrics]);

  const getLabelForRatio = (ratio: number): string => {
    if (sectionRanges.length === 0) return `${Math.round(ratio * 100)}%`;
    let best = sectionRanges[0];
    for (const r of sectionRanges) {
      if (r.ratio <= ratio + 0.04) {
        best = r;
      }
    }
    return best.label;
  };

  const handleJump = (ratio: number) => {
    playSound("click");
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
  };

  const activeSectionLabel = useMemo(() => {
    return getLabelForRatio(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, sectionRanges]);

  // First paw stop index for each distinct section label
  const sectionStartIndices = useMemo(() => {
    const seen = new Set<string>();
    const map = new Map<string, number>();
    for (const stop of pawStops) {
      const lbl = getLabelForRatio(stop.ratio);
      if (!seen.has(lbl)) {
        seen.add(lbl);
        map.set(lbl, stop.index);
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pawStops, sectionRanges]);

  const activeSectionStartIdx = sectionStartIndices.get(activeSectionLabel) ?? 0;

  return (
    <nav
      aria-label="Boo paw trail scroll navigation"
      className={`hidden md:flex fixed right-10 z-30 flex-col justify-between items-center select-none ${
        visible ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{
        top: TOP_BOUND,
        bottom: BOTTOM_OFFSET,
        width: 28,
      }}
    >
      <motion.div
        initial={false}
        animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 8 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full h-full flex flex-col justify-between items-center"
      >
        {pawStops.map((stop) => {
          const isPassed = stop.ratio <= progress + 0.025;
          const distBehind = Math.max(0, progress - stop.ratio);
          const isHovered = hoveredIdx === stop.index;
          const isSectionFirstPaw = stop.index === activeSectionStartIdx;

          // Fresh footprints right behind Boo are crispest; older prints gently fade
          let opacity = 0.1;
          if (isHovered) {
            opacity = 0.95;
          } else if (isSectionFirstPaw) {
            opacity = 0.92;
          } else if (isPassed) {
            const freshness = Math.max(0, 1 - distBehind * 1.45);
            opacity = 0.2 + freshness * 0.44;
          }

          // Hide non-active paw print directly underneath Boo Cat so there's zero clutter
          const isUnderBoo = Math.abs(stop.ratio - progress) < 0.045;
          if (isUnderBoo && !isHovered && !isSectionFirstPaw) {
            opacity = 0;
          }

          const offsetX = stop.side * 5;
          const label = getLabelForRatio(stop.ratio);
          // Show label ONLY on the first paw of the active section (or when directly hovered)
          const showLabel = isHovered || isSectionFirstPaw;

          return (
            <div
              key={stop.index}
              className="relative flex items-center justify-center w-6 h-5"
              style={{ transform: `translateX(${offsetX}px)` }}
            >
              <button
                type="button"
                onClick={() => handleJump(stop.ratio)}
                onMouseEnter={() => setHoveredIdx(stop.index)}
                onMouseLeave={() => setHoveredIdx(null)}
                aria-label={`Jump to ${label} (${Math.round(stop.ratio * 100)}%)`}
                className="flex items-center justify-center w-6 h-6 rounded-full cursor-pointer transition-transform duration-200 hover:scale-125 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--text-primary)]"
                style={{
                  opacity,
                  color: "var(--text-primary)",
                }}
              >
                <span
                  className="inline-flex transition-transform duration-200"
                  style={{ transform: `rotate(${stop.rotate}deg)` }}
                >
                  <PawIcon />
                </span>
              </button>

              {/* Always show a small crisp label next to the active paw; also on hover */}
              <AnimatePresence>
                {showLabel && visible && (
                  <motion.span
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 4 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className={`pointer-events-none absolute right-[calc(100%+14px)] whitespace-nowrap text-[10.5px] font-medium tracking-tight rounded-full px-2 py-0.5 transition-colors ${
                      isHovered
                        ? "text-[var(--text-primary)] bg-[var(--bg-card)]/95 border border-[var(--border-card)] shadow-sm"
                        : "text-[var(--text-primary)]/85 bg-[var(--bg-page)]/80 backdrop-blur-sm border border-[var(--border-grid)]"
                    }`}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </motion.div>
    </nav>
  );
}
