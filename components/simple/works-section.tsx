"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Layers,
  Asterisk,
  ShieldCheck,
  Globe,
  Smartphone,
  Rows3,
  ChevronLeft,
  ChevronRight,
  Repeat2,
  CheckCircle2,
  Cpu,
  Code2,
} from "lucide-react";
import { projects, type Project, type ProjectCategory } from "@/lib/data";
import { playSound } from "@/lib/sound";
import { FadeOnScroll } from "@/components/simple/fade-on-scroll";
import { SafeImage } from "@/components/simple/safe-image";
import { DotChevronButton } from "@/components/simple/dot-chevron-button";

type FilterKey = "all" | ProjectCategory;
type ViewMode = "showcase" | "grid" | "deck";

/* Interactive Flip-Card Deck with Pagination Controls & Throw-Aside Drag */
function PaginationDeckStage({ items }: { items: Project[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    setActiveIdx(0);
    setIsFlipped(false);
  }, [items]);

  const total = items.length;
  const safeIdx = Math.min(Math.max(0, activeIdx), Math.max(0, total - 1));
  const item = items[safeIdx];

  const goTo = (nextIdx: number, dir?: 1 | -1) => {
    if (total <= 1) return;
    playSound("click");
    const wrapped = (nextIdx + total) % total;
    setDirection(dir ?? (nextIdx >= safeIdx ? 1 : -1));
    setIsFlipped(false);
    setActiveIdx(wrapped);
  };

  if (!item) return null;

  const featurePills =
    item.features && item.features.length > 0
      ? item.features.slice(0, 4)
      : item.techStack.slice(0, 4);

  const PILL_ICONS = [CheckCircle2, Layers, Cpu, Code2];

  return (
    <div className="py-3 sm:py-6 flex flex-col items-center">
      {/* Stacked Deck Stage */}
      <div
        className="relative w-full max-w-[360px] sm:max-w-[480px] h-[440px] sm:h-[505px]"
        style={{ perspective: "1400px" }}
      >
        {/* Background Stacked Peek Cards */}
        {total > 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-full rounded-[28px] bg-[#262629] border border-black/15 -translate-y-4 rotate-[2.2deg] scale-[0.94] opacity-70"
          />
        )}
        {total > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-0 h-full rounded-[28px] bg-[#1e1e21] border border-black/15 -translate-y-2 -rotate-[1.6deg] scale-[0.97] opacity-85"
          />
        )}

        {/* Active Draggable & Flippable Card (smooth horizontal swipe on mobile & desktop) */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={item.slug}
            custom={direction}
            initial={{ opacity: 0, x: direction * 48, rotate: direction * 2.5, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, x: -direction * 68, rotate: -direction * 3.5, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.7 }}
            drag={total > 1 ? "x" : false}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.55}
            whileDrag={{ scale: 0.985, rotate: 1 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -52 || info.velocity.x < -280) {
                goTo(safeIdx + 1, 1);
              } else if (info.offset.x > 52 || info.velocity.x > 280) {
                goTo(safeIdx - 1, -1);
              }
            }}
            onClick={() => {
              playSound("toggle");
              setIsFlipped((f) => !f);
            }}
            className="relative w-full h-full cursor-pointer select-none touch-pan-y"
          >
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 24 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative w-full h-full"
            >
              {/* FRONT FACE */}
              <div
                style={{ backfaceVisibility: "hidden" }}
                className="absolute inset-0 rounded-[28px] overflow-hidden border border-black/20 bg-gradient-to-b from-[#45454a] via-[#2b2b2f] to-[#1a1a1d] text-white flex flex-col justify-between shadow-lg"
              >
                <div className="flex-1 flex flex-col justify-between p-5 sm:p-6">
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/65">
                    <span className="uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/85">
                      {item.techStack[0] || "Project"}
                    </span>
                  </div>

                  {/* Framed Center Thumbnail Card (matching Image 2 look) */}
                  <div className="my-auto py-3">
                    <div className="rounded-xl overflow-hidden border border-white/20 shadow-sm">
                      <div className="relative h-[185px] sm:h-[205px] overflow-hidden bg-neutral-100">
                        <SafeImage
                          src={item.image}
                          alt={item.title}
                          width={560}
                          height={360}
                          quality={78}
                          fallbackLabel={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Title + Index + Year */}
                  <div className="flex items-end justify-between gap-3 pt-1">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-white/70 block mb-1">
                        {String(safeIdx + 1).padStart(2, "0")} /{" "}
                        {String(total).padStart(2, "0")}
                      </span>
                      <h4 className="font-display text-[21px] sm:text-[24px] font-semibold leading-tight text-white truncate">
                        {item.title}
                      </h4>
                    </div>
                    <span className="text-[12px] font-mono text-white/75 shrink-0">
                      {item.year || "2025"}
                    </span>
                  </div>
                </div>

                {/* Front Footer Strip */}
                <div className="px-5 py-3 bg-[#151518] border-t border-white/10 flex items-center justify-between">
                  <span className="text-[12px] text-neutral-400">
                    Front &middot; tap to flip
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSound("toggle");
                      setIsFlipped(true);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#252529] border border-white/15 text-[12px] font-medium text-white inline-flex items-center gap-1.5 hover:bg-white/15 transition-colors"
                  >
                    <Repeat2 className="w-3.5 h-3.5 opacity-80" />
                    <span>Flip</span>
                  </button>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className="absolute inset-0 rounded-[28px] overflow-hidden border border-black/20 bg-[#121214] text-white flex flex-col justify-between shadow-lg"
              >
                <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
                  <div className="space-y-3">
                    <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-neutral-400 truncate">
                      {item.category} &middot; {item.techStack[0] || "PROJECT"} &middot;{" "}
                      {item.year || "2025"}
                    </div>

                    <h4 className="font-display text-[22px] sm:text-[25px] font-semibold leading-tight text-white line-clamp-2">
                      {item.title}
                    </h4>

                    <div className="flex flex-wrap gap-1.5">
                      {item.techStack.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-[11px] text-neutral-300"
                        >
                          #{tag.replace(/\s+/g, "")}
                        </span>
                      ))}
                    </div>

                    <p className="text-[12.5px] sm:text-[13px] text-neutral-300 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>

                    <div className="border-l-2 border-white/70 pl-3 py-0.5 text-[12.5px] sm:text-[13px] font-medium text-white leading-snug line-clamp-2">
                      {item.features?.[0] || item.longDescription || item.description}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {featurePills.map((feat, i) => {
                        const PillIcon = PILL_ICONS[i % PILL_ICONS.length];
                        return (
                          <div
                            key={feat}
                            className="px-2.5 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-neutral-200 flex items-center gap-1.5 min-w-0"
                          >
                            <PillIcon className="w-3 h-3 text-neutral-400 shrink-0" />
                            <span className="truncate">{feat}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Role & View Project CTA */}
                  <div className="pt-3 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-neutral-400 truncate">
                      {item.role || "Developer & QA"}
                    </span>
                    <Link
                      href={`/projects/${item.slug}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        playSound("pop");
                      }}
                      className="px-4 py-2 rounded-full bg-white text-[#111111] text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity shrink-0"
                    >
                      <span>View project</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Back Footer Strip */}
                <div className="px-5 py-3 bg-[#17171a] border-t border-white/10 flex items-center justify-between">
                  <span className="text-[12px] text-neutral-400">
                    Back &middot; tap to flip
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSound("toggle");
                      setIsFlipped(false);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#252529] border border-white/15 text-[12px] font-medium text-white inline-flex items-center gap-1.5 hover:bg-white/15 transition-colors"
                  >
                    <Repeat2 className="w-3.5 h-3.5 opacity-80" />
                    <span>Flip</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination Controls Below Deck (compact counter on mobile, dots on desktop) */}
      <div className="mt-6 sm:mt-7 flex items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={() => goTo(safeIdx - 1, -1)}
          aria-label="Previous project card"
          className="w-10 h-10 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] flex items-center justify-center transition-colors shrink-0 shadow-sm active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Mobile compact progress pill */}
        <div className="sm:hidden px-3.5 py-1.5 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11.5px] font-mono text-[var(--text-primary)] tabular-nums">
          {String(safeIdx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </div>

        {/* Desktop dots */}
        <div className="hidden sm:flex items-center gap-1.5">
          {items.map((dotItem, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={dotItem.slug}
                type="button"
                aria-label={`Go to card ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-2 rounded-full transition-all duration-300 shrink-0 ${
                  active
                    ? "w-6 bg-[#111111]"
                    : "w-2 bg-neutral-400/50 hover:bg-neutral-600"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(safeIdx + 1, 1)}
          aria-label="Next project card"
          className="w-10 h-10 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] flex items-center justify-center transition-colors shrink-0 shadow-sm active:scale-95"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-3 text-[11px] sm:text-[11.5px] font-mono text-[var(--text-muted)] text-center">
        <span className="sm:hidden">Swipe left / right &middot; Tap to flip</span>
        <span className="hidden sm:inline">Throw the top card aside, or tap it to flip.</span>
      </p>
    </div>
  );
}

export function SimpleWorksSection() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("showcase");

  // Default to Deck view automatically on mobile (< sm)
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => {
      if (mq.matches) {
        setViewMode("deck");
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const leadFeatured = projects[12]; // GRAHCIS
  const secondaryFeatured = useMemo(
    () => [projects[10], projects[8], projects[9]], // Saucedemo, SICAPA, Triva
    [],
  );

  const counts = useMemo(
    () => ({
      all: projects.length,
      web: projects.filter((p) => p.category === "web").length,
      qa: projects.filter((p) => p.category === "qa").length,
      mobile: projects.filter((p) => p.category === "mobile").length,
    }),
    [],
  );

  const filteredProjects = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((p) => p.category === filter);
  }, [filter]);

  const handleFilterChange = (next: FilterKey) => {
    playSound("click");
    setFilter(next);
    if (next !== "all" && viewMode === "showcase") {
      setViewMode("grid");
    }
  };

  return (
    <section
      id="works"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
    >
      <FadeOnScroll className="flex flex-col items-start gap-1.5 mb-5 sm:mb-6">
        <h2 className="font-display text-[32px] sm:text-[40px] font-medium tracking-[-0.025em]">
          Works.
        </h2>
        <span className="text-[12px] font-mono text-[var(--text-muted)]">
          {filteredProjects.length} project
          {filteredProjects.length > 1 ? "s" : ""} &middot; Web, Mobile &amp; QA
        </span>
      </FadeOnScroll>

      {/* Filter Tabs: Clean editorial underline strip on mobile, segmented pill on desktop */}
      <div className="mb-5 sm:mb-3">
        {/* Mobile minimal underline tabs */}
        <div className="sm:hidden flex items-center justify-between border-b border-[var(--border-grid)]">
          {(
            [
              { key: "all", label: "All", count: counts.all },
              { key: "qa", label: "QA", count: counts.qa },
              { key: "web", label: "Web", count: counts.web },
              { key: "mobile", label: "Mobile", count: counts.mobile },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleFilterChange(tab.key)}
                className={`relative pb-2.5 pt-1 text-[13px] font-medium transition-colors ${
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span>{tab.label}</span>
                <sup className="text-[9.5px] font-mono opacity-60 ml-0.5">
                  {tab.count}
                </sup>
                {active && (
                  <motion.span
                    layoutId="works-mobile-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full bg-[#111111]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop segmented pill bar */}
        <div className="hidden sm:inline-flex items-center gap-0.5 p-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)]">
          {(
            [
              { key: "all", label: "All", count: counts.all, icon: Asterisk },
              {
                key: "qa",
                label: "Quality Assurance",
                count: counts.qa,
                icon: ShieldCheck,
              },
              { key: "web", label: "Web Apps", count: counts.web, icon: Globe },
              {
                key: "mobile",
                label: "Mobile",
                count: counts.mobile,
                icon: Smartphone,
              },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleFilterChange(tab.key)}
                className={`relative px-3.5 py-1.5 rounded-full text-[12.5px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors duration-200 ${
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="works-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)]"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5 opacity-75" />
                <span className="relative z-10">{tab.label}</span>
                <sup className="relative z-10 text-[10px] font-mono opacity-60 ml-0.5">
                  {tab.count}
                </sup>
              </button>
            );
          })}
        </div>
      </div>

      {/* Segmented View Mode Bar with Smooth Sliding Pill Indicator (hidden on mobile; Deck only) */}
      <div className="hidden sm:flex flex-wrap items-center justify-between gap-4 mb-10">
        <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)]">
          {(
            [
              { id: "showcase", label: "Showcase", icon: Rows3 },
              { id: "grid", label: "Grid", icon: LayoutGrid },
              { id: "deck", label: "Deck", icon: Layers },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  playSound("click");
                  setViewMode(mode.id);
                }}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors duration-200 ${
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="works-view-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)]"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5 opacity-75" />
                <span className="relative z-10">{mode.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11.5px] text-[var(--text-muted)] hidden sm:inline">
          {viewMode === "deck"
            ? "Tap a card to flip or paginate through projects"
            : "Click any card to open full project page"}
        </span>
      </div>

      {/* Animated Tab Content Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${filter}-${viewMode}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* VIEW 1: CLEAN EDITORIAL SHOWCASE (NO TABS, NO CLUTTER) */}
          {viewMode === "showcase" && filter === "all" && (
            <div className="space-y-6">
              {/* Lead Spotlight Card */}
              <div className="rounded-[28px] bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400/70 transition-colors p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                <Link
                  href={`/projects/${leadFeatured.slug}`}
                  onClick={() => playSound("pop")}
                  className="lg:col-span-7 relative h-[240px] sm:h-[330px] rounded-2xl overflow-hidden bg-[var(--bg-tile)] border border-[var(--border-card)] block group"
                >
                  <SafeImage
                    src={leadFeatured.image}
                    alt={leadFeatured.title}
                    width={820}
                    height={500}
                    quality={80}
                    fallbackLabel={leadFeatured.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm text-white text-[10.5px] font-mono uppercase tracking-wider">
                    Featured &middot; {leadFeatured.category} &middot;{" "}
                    {leadFeatured.year || "2026"}
                  </span>
                </Link>

                <div className="lg:col-span-5 flex flex-col justify-between gap-5 py-1">
                  <div className="space-y-3.5">
                    <span className="text-[11.5px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                      {leadFeatured.role || "Featured Project"}
                    </span>
                    <h3 className="font-display text-[22px] sm:text-[28px] font-semibold tracking-[-0.02em] leading-[1.18] text-[var(--text-primary)]">
                      {leadFeatured.title}
                    </h3>
                    <p className="text-[14px] sm:text-[15px] text-[var(--text-secondary)] leading-relaxed line-clamp-4">
                      {leadFeatured.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {leadFeatured.techStack.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11px] font-mono text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <DotChevronButton
                      size="md"
                      label="Open Project"
                      href={`/projects/${leadFeatured.slug}`}
                      onClick={() => playSound("pop")}
                    />
                  </div>
                </div>
              </div>

              {/* 3-Column Clean Companion Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {secondaryFeatured.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/projects/${item.slug}`}
                    onClick={() => playSound("pop")}
                    className="group rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400/70 transition-colors p-4 sm:p-5 flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="relative h-44 rounded-2xl overflow-hidden bg-[var(--bg-tile)] border border-[var(--border-card)] mb-4">
                        <SafeImage
                          src={item.image}
                          alt={item.title}
                          width={520}
                          height={320}
                          quality={74}
                          fallbackLabel={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono uppercase">
                          {item.category} &middot; {item.year || "2025"}
                        </span>
                      </div>

                      <h4 className="font-display text-[17px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
                        {item.title}
                      </h4>
                      <p className="text-[13px] text-[var(--text-secondary)] mt-2 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--border-card)] flex items-center justify-between text-[12px] font-medium text-[var(--text-primary)]">
                      <span className="text-[11px] font-mono text-[var(--text-muted)] truncate pr-2">
                        {item.techStack.slice(0, 2).join(" · ")}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        Open
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 2: GRID VIEW (NO image zoom, NO hover shadow) */}
          {(viewMode === "grid" ||
            (viewMode === "showcase" && filter !== "all")) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProjects.map((item) => (
                <motion.div
                  key={item.slug}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35 }}
                >
                  <Link
                    href={`/projects/${item.slug}`}
                    onClick={() => playSound("pop")}
                    className="group bg-[var(--bg-card)] rounded-3xl p-5 sm:p-6 border border-[var(--border-card)] hover:border-neutral-400 transition-colors flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="relative h-44 rounded-2xl overflow-hidden bg-[var(--bg-tile)] mb-4 border border-[var(--border-card)]">
                        <SafeImage
                          src={item.image}
                          alt={item.title}
                          width={560}
                          height={320}
                          quality={70}
                          fallbackLabel={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono uppercase">
                          {item.category}
                        </span>
                        <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-mono">
                          {item.year || "2025"}
                        </span>
                      </div>

                      <h4 className="text-[18px] font-semibold text-[var(--text-primary)] leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[12px] text-[var(--text-muted)] mt-1 font-mono">
                        {item.techStack.slice(0, 4).join(" · ")}
                      </p>
                      <p className="text-[13.5px] text-[var(--text-secondary)] mt-3 leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[var(--border-card)] flex items-center justify-between text-[12px] font-medium text-[var(--text-primary)]">
                      <span>View project details</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* VIEW 3: PAGINATED FLIP DECK VIEW */}
          {viewMode === "deck" && filteredProjects.length > 0 && (
            <PaginationDeckStage items={filteredProjects} />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
