"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Layers,
  Sparkles,
} from "lucide-react";
import { projects, type Project, type ProjectCategory } from "@/lib/data";
import { playSound } from "@/lib/sound";

interface WorksSectionProps {
  onSelectProject: (project: Project) => void;
}

type FilterKey = "all" | ProjectCategory;
type ViewMode = "showcase" | "grid" | "deck";

const PROCESS_CARDS = [
  {
    step: "01",
    title: "Exploratory First.",
    body: "Before writing rigid scripts, I explore live modules like GRAHCIS Setup Item to map real user flows, state edges, and hidden assumptions.",
  },
  {
    step: "02",
    title: "Positive, Negative & Edge.",
    body: "I structure test cases across happy paths, mandatory field boundaries, and multi-role permissions (standard_user, Kaprodi, Dosen).",
  },
  {
    step: "03",
    title: "Severity-Ranked Triage.",
    body: "Every defect report includes reproducible steps, expected vs actual results, evidence, and clear Severity & Priority classification.",
  },
  {
    step: "04",
    title: "Builder-Eye Root Cause.",
    body: "Having built full-stack apps with Next.js, React, and Laravel, I understand API contracts and state bugs from both sides.",
  },
];

export function SimpleWorksSection({ onSelectProject }: WorksSectionProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("showcase");
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [deckIdx, setDeckIdx] = useState(0);

  const featuredList = useMemo(
    () => [projects[12], projects[10], projects[8], projects[9]], // GRAHCIS, Saucedemo, SICAPA, Triva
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
  const safeDeckIdx =
    filteredProjects.length > 0 ? deckIdx % filteredProjects.length : 0;
  const currentDeckProject = filteredProjects[safeDeckIdx];

  const handleFilterChange = (next: FilterKey) => {
    playSound("click");
    setFilter(next);
    setDeckIdx(0);
    if (next !== "all" && viewMode === "showcase") {
      setViewMode("grid");
    }
  };

  return (
    <section
      id="works"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <h2 className="font-display text-[30px] sm:text-[38px] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
          Works.
        </h2>
        <span className="text-[12px] font-mono text-[var(--text-muted)]">
          {filteredProjects.length} project
          {filteredProjects.length > 1 ? "s" : ""} &middot; Web, Mobile &amp; QA
        </span>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {(
          [
            { key: "all", label: "All", count: counts.all },
            { key: "qa", label: "Quality Assurance", count: counts.qa },
            { key: "web", label: "Web Apps", count: counts.web },
            { key: "mobile", label: "Mobile", count: counts.mobile },
          ] as { key: FilterKey; label: string; count: number }[]
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleFilterChange(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                active
                  ? "bg-[#111111] dark:bg-white text-white dark:text-[#111111]"
                  : "bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-card)] hover:border-neutral-400"
              }`}
            >
              {active && <span className="mr-1">&bull;</span>}
              {tab.label}{" "}
              <span className="opacity-65 ml-0.5 font-mono text-[11px]">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "showcase", label: "Showcase", icon: Sparkles },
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
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                  active
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-card)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Stacked Project Initial Badges */}
        <div className="hidden sm:flex items-center gap-2.5">
          <div className="flex -space-x-2">
            {["G", "S", "L", "T"].map((letter, idx) => (
              <span
                key={letter}
                className={`w-6 h-6 rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-[var(--bg-page)] ${
                  idx === 0
                    ? "bg-[#111111] text-white"
                    : idx === 1
                      ? "bg-neutral-700 text-white"
                      : idx === 2
                        ? "bg-neutral-500 text-white"
                        : "bg-neutral-300 text-neutral-900"
                }`}
              >
                {letter}
              </span>
            ))}
          </div>
          <span className="text-[11.5px] text-[var(--text-muted)]">
            Click any card for full case study
          </span>
        </div>
      </div>

      {/* VIEW 1: FEATURED SHOWCASE (when filter=all & viewMode=showcase) */}
      {viewMode === "showcase" && filter === "all" && (
        <div className="space-y-6">
          {/* Quick Featured Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[20px] sm:text-[26px] font-medium tracking-tight text-[var(--text-primary)]">
                {currentFeatured.title}
              </h3>
              <span className="inline-block mt-1 text-[12px] text-[var(--text-muted)] font-mono">
                #{currentFeatured.category.toUpperCase()} &middot;{" "}
                {currentFeatured.techStack.slice(0, 3).join(" · ")}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {featuredList.map((f, idx) => (
                <button
                  key={f.slug}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setFeaturedIdx(idx);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
                    featuredIdx === idx
                      ? "bg-[#111111] dark:bg-white text-white dark:text-[#111111] border-transparent"
                      : "bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-card)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentFeatured.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              {/* Left Visual Preview Card */}
              <div className="lg:col-span-6 rounded-3xl bg-[var(--bg-tile)] p-5 border border-[var(--border-card)] flex flex-col justify-between">
                <div className="rounded-2xl overflow-hidden relative h-[220px] sm:h-[250px] bg-neutral-900 border border-[var(--border-card)]">
                  <img
                    src={currentFeatured.image}
                    alt={currentFeatured.title}
                    className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-300">
                        {currentFeatured.role}
                      </span>
                      <div className="text-base font-semibold leading-tight mt-0.5">
                        {currentFeatured.title}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10.5px] font-mono shrink-0">
                      {currentFeatured.year || "2025"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="bg-[var(--bg-card)] rounded-2xl p-3.5 border border-[var(--border-card)] text-[12px] text-[var(--text-secondary)]">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] block mb-1">
                      Key Highlights
                    </span>
                    <ul className="space-y-1">
                      {(currentFeatured.features || [])
                        .slice(0, 2)
                        .map((feat) => (
                          <li key={feat} className="truncate">
                            &bull; {feat}
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Narrative & Actions */}
              <div className="lg:col-span-6 rounded-3xl bg-[var(--bg-card)] p-6 sm:p-9 border border-[var(--border-card)] flex flex-col justify-between">
                <div className="space-y-4">
                  <p className="text-[15px] sm:text-[17px] font-normal leading-[1.65] text-[var(--text-primary)]">
                    {currentFeatured.description}
                  </p>

                  {currentFeatured.longDescription && (
                    <div className="pt-3 border-t border-[var(--border-card)] space-y-2">
                      <div className="text-[12px] font-medium text-[var(--text-muted)]">
                        Role: {currentFeatured.role || "Developer & QA"}
                      </div>
                      <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed line-clamp-4">
                        {currentFeatured.longDescription}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/projects/${currentFeatured.slug}`}
                    onClick={() => playSound("pop")}
                    className="inline-flex items-center gap-3 bg-[#111111] dark:bg-white hover:opacity-90 text-white dark:text-[#111111] text-[13px] font-medium pl-5 pr-2 py-2 rounded-full transition-all active:scale-95"
                  >
                    <span>Open Case Study</span>
                    <span className="w-7 h-7 rounded-full bg-white dark:bg-[#111111] text-[#111111] dark:text-white flex items-center justify-center text-xs font-bold">
                      &rarr;
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setViewMode("grid");
                    }}
                    className="px-4 py-2 rounded-full border border-[var(--border-card)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tile)] transition-colors"
                  >
                    Browse all {projects.length} &rarr;
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 4 Process Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROCESS_CARDS.map((card) => (
              <div
                key={card.step}
                className="bg-[var(--bg-card)] rounded-2xl p-6 border border-[var(--border-card)] flex flex-col justify-between"
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-tile)] flex items-center justify-center text-[var(--text-primary)] mb-5 font-mono text-xs">
                  {card.step}
                </div>
                <div>
                  <h4 className="text-[14px] font-semibold text-[var(--text-primary)] mb-2">
                    {card.title}
                  </h4>
                  <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                    {card.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: GRID VIEW */}
      {(viewMode === "grid" ||
        (viewMode === "showcase" && filter !== "all")) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((item) => (
            <motion.div
              key={item.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="group bg-[var(--bg-card)] rounded-3xl p-5 sm:p-6 border border-[var(--border-card)] hover:border-neutral-400 dark:hover:border-neutral-600 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 rounded-2xl overflow-hidden bg-[var(--bg-tile)] mb-4 border border-[var(--border-card)]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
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

              <div className="mt-5 pt-4 border-t border-[var(--border-card)] flex items-center justify-between gap-2 text-[12px] font-medium">
                <Link
                  href={`/projects/${item.slug}`}
                  onClick={() => playSound("pop")}
                  className="text-[var(--text-primary)] hover:underline inline-flex items-center gap-1"
                >
                  <span>Case Study</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    onSelectProject(item);
                  }}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                >
                  <span>Quick Preview</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* VIEW 3: INTERACTIVE DECK VIEW (poulo.site Deck Paradigm) */}
      {viewMode === "deck" && currentDeckProject && (
        <div className="space-y-6">
          <div className="relative max-w-[760px] mx-auto pt-4 pb-2">
            {/* Stacked Back Cards */}
            <div
              aria-hidden="true"
              className="mx-6 h-5 rounded-t-3xl bg-[var(--bg-tile)] border border-b-0 border-[var(--border-card)] opacity-60"
            />
            <div
              aria-hidden="true"
              className="mx-3 h-4 rounded-t-3xl bg-[var(--bg-tile)] border border-b-0 border-[var(--border-card)] opacity-85"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={currentDeckProject.slug}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border-card)] p-6 sm:p-8 shadow-lg"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 h-48 rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-tile)]">
                    <img
                      src={currentDeckProject.image}
                      alt={currentDeckProject.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                      <span>
                        0{safeDeckIdx + 1} / {filteredProjects.length} &middot;{" "}
                        {currentDeckProject.category.toUpperCase()}
                      </span>
                      <span>{currentDeckProject.year || "2025"}</span>
                    </div>
                    <h4 className="text-xl font-semibold text-[var(--text-primary)]">
                      {currentDeckProject.title}
                    </h4>
                    <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                      {currentDeckProject.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentDeckProject.techStack.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-full bg-[var(--bg-tile)] text-[11px] font-mono text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="pt-3 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/projects/${currentDeckProject.slug}`}
                        onClick={() => playSound("pop")}
                        className="px-4 py-2 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12px] font-medium inline-flex items-center gap-1.5"
                      >
                        <span>Open Case Study</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onSelectProject(currentDeckProject)}
                        className="px-3.5 py-2 rounded-full border border-[var(--border-card)] text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Quick Preview
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setDeckIdx(
                    (i) =>
                      (i - 1 + filteredProjects.length) %
                      filteredProjects.length,
                  );
                }}
                className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center hover:bg-[var(--bg-tile)]"
                aria-label="Previous card"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[12px] font-mono text-[var(--text-muted)]">
                Card {safeDeckIdx + 1} of {filteredProjects.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setDeckIdx((i) => (i + 1) % filteredProjects.length);
                }}
                className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center hover:bg-[var(--bg-tile)]"
                aria-label="Next card"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
