"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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

type FilterKey = "all" | ProjectCategory;
type ViewMode = "showcase" | "grid" | "deck";

const PROCESS_CARDS = [
  {
    step: "01",
    title: "Exploratory First.",
    body: "Explore live flows before rigid scripting to uncover state edge cases and hidden system behavior.",
  },
  {
    step: "02",
    title: "Positive, Negative & Edge.",
    body: "Cover happy paths, mandatory boundaries, and multi-role permissions across real workflows.",
  },
  {
    step: "03",
    title: "Severity-Ranked Triage.",
    body: "Document reproducible steps, expected vs actual results, and clear Severity & Priority.",
  },
  {
    step: "04",
    title: "Builder-Eye Root Cause.",
    body: "Connect UI symptoms back to React state, API payloads, and backend validation logic.",
  },
];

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
    <div className="py-4 sm:py-6 flex flex-col items-center">
      {/* Stacked Deck Stage */}
      <div
        className="relative w-full max-w-[440px] sm:max-w-[480px] h-[475px] sm:h-[505px]"
        style={{ perspective: "1400px" }}
      >
        {/* Background Stacked Peek Cards */}
        {total > 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-full rounded-[28px] bg-[#262629] dark:bg-[#1f1f23] border border-black/15 dark:border-white/10 -translate-y-4 rotate-[2.2deg] scale-[0.94] opacity-70"
          />
        )}
        {total > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-0 h-full rounded-[28px] bg-[#1e1e21] dark:bg-[#1a1a1d] border border-black/15 dark:border-white/15 -translate-y-2 -rotate-[1.6deg] scale-[0.97] opacity-85"
          />
        )}

        {/* Active Draggable & Flippable Card */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={item.slug}
            custom={direction}
            initial={{ opacity: 0, x: direction * 64, rotate: direction * 3, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, x: -direction * 90, rotate: -direction * 5, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            drag={total > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragEnd={(_, info) => {
              if (info.offset.x < -75 || info.velocity.x < -420) {
                goTo(safeIdx + 1, 1);
              } else if (info.offset.x > 75 || info.velocity.x > 420) {
                goTo(safeIdx - 1, -1);
              }
            }}
            onClick={() => {
              playSound("toggle");
              setIsFlipped((f) => !f);
            }}
            className="relative w-full h-full cursor-pointer select-none"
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
                className="absolute inset-0 rounded-[28px] overflow-hidden border border-black/20 dark:border-white/15 bg-gradient-to-b from-[#45454a] via-[#2b2b2f] to-[#1a1a1d] text-white flex flex-col justify-between shadow-lg"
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
                    <div className="rounded-xl overflow-hidden bg-white p-2 shadow-md">
                      <div className="relative h-[185px] sm:h-[205px] rounded-lg overflow-hidden bg-neutral-100">
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={560}
                          height={360}
                          quality={78}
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
                className="absolute inset-0 rounded-[28px] overflow-hidden border border-black/20 dark:border-white/15 bg-[#121214] text-white flex flex-col justify-between shadow-lg"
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

      {/* Pagination Controls Below Deck */}
      <div className="mt-7 flex items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={() => goTo(safeIdx - 1, -1)}
          aria-label="Previous project card"
          className="w-10 h-10 rounded-full border border-[var(--border-card)] bg-[var(--bg-tile)] hover:bg-[var(--bg-card)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {items.map((dotItem, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={dotItem.slug}
                type="button"
                aria-label={`Go to card ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active
                    ? "w-6 bg-[var(--text-primary)]"
                    : "w-1.5 bg-[var(--text-muted)]/40 hover:bg-[var(--text-muted)]"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(safeIdx + 1, 1)}
          aria-label="Next project card"
          className="w-10 h-10 rounded-full border border-[var(--border-card)] bg-[var(--bg-tile)] hover:bg-[var(--bg-card)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-4 text-[11.5px] font-mono text-[var(--text-muted)] text-center">
        Throw the top card aside, or tap it to flip.
      </p>
    </div>
  );
}

export function SimpleWorksSection() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("showcase");
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);

  const featuredList = useMemo(
    () => [projects[12], projects[10], projects[8], projects[9]],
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

  const currentFeatured = featuredList[featuredIdx % featuredList.length];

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
      <FadeOnScroll className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <h2 className="font-display text-[32px] sm:text-[40px] font-medium tracking-[-0.025em]">
          Works.
        </h2>
        <span className="text-[12px] font-mono">
          {filteredProjects.length} project
          {filteredProjects.length > 1 ? "s" : ""} &middot; Web, Mobile &amp; QA
        </span>
      </FadeOnScroll>

      {/* Segmented Filter Pill Bar with Smooth Sliding Pill Indicator */}
      <div className="mb-3">
        <div className="inline-flex flex-wrap items-center gap-0.5 p-1 rounded-2xl sm:rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] max-w-full">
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
                className={`relative px-3.5 py-1.5 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors duration-200 ${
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

      {/* Segmented View Mode Bar with Smooth Sliding Pill Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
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
          {/* VIEW 1: UNIQUE INTERACTIVE EDITORIAL SHOWCASE */}
          {viewMode === "showcase" && filter === "all" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                {featuredList.map((f, idx) => {
                  const active = featuredIdx === idx;
                  return (
                    <button
                      key={f.slug}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setFeaturedIdx(idx);
                      }}
                      className={`px-3.5 py-2 rounded-2xl text-left border transition-colors duration-200 flex items-center gap-2.5 ${
                        active
                          ? "bg-[var(--bg-card)] border-[var(--text-primary)]/35"
                          : "bg-[var(--bg-tile)]/70 border-[var(--border-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="text-[10.5px] font-mono opacity-70">
                        0{idx + 1}
                      </span>
                      <span className="text-[12.5px] font-medium truncate max-w-[170px]">
                        {f.title.split("–")[0].split("-")[0].trim()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeatured.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-[30px] bg-[var(--bg-tile)] border border-[var(--border-card)] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  {/* Left: Browser Mockup Frame (NO image enlarge, NO hover shadow) */}
                  <div className="lg:col-span-7">
                    <Link
                      href={`/projects/${currentFeatured.slug}`}
                      onClick={() => playSound("pop")}
                      className="block rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-card)] group"
                    >
                      <div className="px-4 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border-card)] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                        </div>
                        <span className="text-[10.5px] font-mono text-[var(--text-muted)] truncate">
                          isna.dev/projects/{currentFeatured.slug}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg-tile)] text-[var(--text-secondary)]">
                          {currentFeatured.year || "2025"}
                        </span>
                      </div>

                      <div className="relative h-[240px] sm:h-[310px] overflow-hidden bg-neutral-900">
                        <Image
                          src={currentFeatured.image}
                          alt={currentFeatured.title}
                          width={760}
                          height={460}
                          quality={78}
                          className="w-full h-full object-cover opacity-95"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2 text-white">
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-300">
                              {currentFeatured.role}
                            </span>
                            <h3 className="text-lg sm:text-xl font-semibold leading-snug">
                              {currentFeatured.title}
                            </h3>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {currentFeatured.techStack.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-mono"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>

                  {/* Right: Editorial Details + Interactive 4-Step Process Rail */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-[14.5px] sm:text-[15.5px] text-[var(--text-primary)] leading-relaxed">
                        {currentFeatured.description}
                      </p>

                      <div className="mt-5 space-y-2">
                        {PROCESS_CARDS.map((card, idx) => {
                          const active = activeProcessIdx === idx;
                          return (
                            <button
                              key={card.step}
                              type="button"
                              onMouseEnter={() => setActiveProcessIdx(idx)}
                              onClick={() => {
                                playSound("click");
                                setActiveProcessIdx(idx);
                              }}
                              className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition-colors duration-200 ${
                                active
                                  ? "bg-[var(--bg-card)] border-[var(--text-primary)]/25"
                                  : "bg-transparent border-transparent hover:bg-[var(--bg-card)]/60"
                              }`}
                            >
                              <div className="flex items-center justify-between text-[12.5px] font-medium text-[var(--text-primary)]">
                                <span>
                                  <span className="font-mono text-[11px] text-[var(--text-muted)] mr-2">
                                    {card.step}
                                  </span>
                                  {card.title}
                                </span>
                              </div>
                              {active && (
                                <p className="mt-1 text-[12px] text-[var(--text-secondary)] leading-relaxed pl-6">
                                  {card.body}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={`/projects/${currentFeatured.slug}`}
                        onClick={() => playSound("pop")}
                        className="btn-pill-primary inline-flex items-center gap-3 text-[13px] font-medium pl-5 pr-2 py-2"
                      >
                        <span>Open Project</span>
                        <span className="w-7 h-7 rounded-full bg-white dark:bg-[#111111] text-[#111111] dark:text-white flex items-center justify-center text-xs font-bold">
                          &rarr;
                        </span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          playSound("click");
                          setViewMode("deck");
                        }}
                        className="btn-pill-secondary px-4 py-2 text-[12.5px] font-medium"
                      >
                        Try Card Deck &rarr;
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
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
                    className="group bg-[var(--bg-card)] rounded-3xl p-5 sm:p-6 border border-[var(--border-card)] hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="relative h-44 rounded-2xl overflow-hidden bg-[var(--bg-tile)] mb-4 border border-[var(--border-card)]">
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={560}
                          height={320}
                          quality={70}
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
