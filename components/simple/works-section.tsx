"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import {
  ArrowRight,
  LayoutGrid,
  Layers,
  Sparkles,
  ShieldCheck,
  Globe,
  Smartphone,
  Rows3,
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

/* Larger, Luxurious Scroll-Driven Deck Mode (Advances on Scroll, No Pagination) */
function ScrollDeckStage({ items }: { items: Project[] }) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (items.length === 0) return;
    const mapped = Math.min(
      items.length - 1,
      Math.max(0, Math.floor(latest * items.length)),
    );
    setActiveIdx(mapped);
  });

  const safeIdx = Math.min(items.length - 1, Math.max(0, activeIdx));
  const runwayHeight = `${Math.max(240, items.length * 46)}vh`;

  return (
    <div ref={runwayRef} style={{ height: runwayHeight }} className="relative">
      <div className="sticky top-24 sm:top-24 pt-2 pb-10">
        <div className="max-w-[980px] mx-auto">
          <div className="flex items-center justify-between text-[12px] font-mono text-[var(--text-muted)] mb-3 px-1">
            <span>
              Scroll to explore deck &middot;{" "}
              <strong className="text-[var(--text-primary)]">
                {String(safeIdx + 1).padStart(2, "0")}
              </strong>{" "}
              / {String(items.length).padStart(2, "0")}
            </span>
            <span className="uppercase">{items[safeIdx]?.category}</span>
          </div>

          {/* Sleek Progress Rail */}
          <div className="w-full h-1 rounded-full bg-[var(--bg-tile)] overflow-hidden mb-6">
            <motion.div
              className="h-full bg-[var(--text-primary)] rounded-full"
              animate={{
                width: `${((safeIdx + 1) / Math.max(1, items.length)) * 100}%`,
              }}
              transition={{ type: "spring", stiffness: 240, damping: 28 }}
            />
          </div>

          {/* Large Luxury 3D Stacked Deck */}
          <div
            className="relative h-[500px] sm:h-[460px]"
            style={{ perspective: "1400px" }}
          >
            {items.map((item, idx) => {
              const offset = idx - safeIdx;
              const isVisible = offset >= -1 && offset <= 3;
              if (!isVisible) return null;

              const isPast = offset < 0;
              const zIndex = items.length - Math.abs(offset);
              const scale = isPast ? 0.92 : 1 - offset * 0.04;
              const translateY = isPast ? -52 : offset * 18;
              const rotateX = isPast ? 8 : offset * -2;
              const rotateZ =
                offset === 0 ? 0 : offset % 2 === 1 ? 1.1 : -1.1;
              const opacity = isPast ? 0 : Math.max(0.28, 1 - offset * 0.24);

              return (
                <motion.div
                  key={item.slug}
                  animate={{
                    scale,
                    y: translateY,
                    rotateX,
                    rotateZ,
                    opacity,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 220,
                    damping: 25,
                    mass: 0.9,
                  }}
                  style={{ zIndex, transformStyle: "preserve-3d" }}
                  className={`absolute inset-0 bg-[var(--bg-card)] rounded-[32px] border border-[var(--border-card)] p-6 sm:p-9 shadow-lg ${
                    offset === 0 ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 items-center h-full">
                    <div className="sm:col-span-6 h-48 sm:h-full rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-tile)]">
                      <Image
                        src={item.image}
                        alt={item.title}
                        width={640}
                        height={460}
                        quality={78}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-6 flex flex-col justify-between h-full py-1 space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11.5px] font-mono text-[var(--text-muted)]">
                          <span>
                            {String(idx + 1).padStart(2, "0")} &middot;{" "}
                            {item.category.toUpperCase()}
                          </span>
                          <span>{item.year || "2025"}</span>
                        </div>
                        <h4 className="font-display text-[22px] sm:text-[26px] font-semibold text-[var(--text-primary)] leading-tight">
                          {item.title}
                        </h4>
                        <p className="text-[13.5px] sm:text-[14.5px] text-[var(--text-secondary)] leading-relaxed line-clamp-4">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.techStack.slice(0, 5).map((t) => (
                            <span
                              key={t}
                              className="px-3 py-1 rounded-full bg-[var(--bg-tile)] text-[11px] font-mono text-[var(--text-secondary)]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2">
                        <Link
                          href={`/projects/${item.slug}`}
                          onClick={() => playSound("pop")}
                          className="btn-pill-primary px-5 py-2.5 text-[13px] font-medium inline-flex items-center gap-2"
                        >
                          <span>Open Project</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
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
              { key: "all", label: "All", count: counts.all, icon: Sparkles },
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
            ? "Scroll to flip through project deck"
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
                        Try Scroll Deck &rarr;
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

          {/* VIEW 3: SCROLL-DRIVEN DECK VIEW */}
          {viewMode === "deck" && filteredProjects.length > 0 && (
            <ScrollDeckStage items={filteredProjects} />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
