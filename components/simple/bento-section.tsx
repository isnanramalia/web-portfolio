"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, Search, Check, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/data";
import { playSound } from "@/lib/sound";
import { FadeOnScroll } from "@/components/simple/fade-on-scroll";
import { SafeImage } from "@/components/simple/safe-image";

interface BentoSectionProps {
  onToast: (msg: string) => void;
}

const PARTNER_LOGOS = [
  { name: "Bank Negara Indonesia (BNI)", logo: "/logo/bni.png" },
  { name: "SRLand Properties", logo: "/logo/srland.png" },
  { name: "Teknik Elektro UDINUS", logo: "/logo/udinus.png" },
  { name: "Leolit Games", logo: "/logo/leolit-games.png" },
  { name: "Bengkel Koding", logo: "/logo/bengkelkoding.png" },
  { name: "DNCC Semarang", logo: "/logo/dncc.png" },
];

const TEST_ROLES = [
  {
    id: "standard_user",
    label: "standard_user",
    status: "PASS",
    note: "Login, catalog browse, cart & checkout verified end-to-end.",
  },
  {
    id: "problem_user",
    label: "problem_user",
    status: "BUGS (6)",
    note: "Detected broken product images, Remove button failure & sort lock.",
  },
  {
    id: "locked_out_user",
    label: "locked_out_user",
    status: "BLOCKED",
    note: "Verified error banner & blocked session handling as expected.",
  },
];

/* Flexible Pointer-Tracked Interactive Card Wrapper */
function InteractiveBentoCard({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setSpot({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        });
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={`relative overflow-hidden rounded-3xl bg-white dark:bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400/70 dark:hover:border-white/30 transition-colors duration-300 ${className}`}
    >
      {/* Pointer-tracked radial spotlight (no shadow, no enlarge) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${spot.x}px ${spot.y}px, rgba(148, 163, 184, 0.14), transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">
        {children}
      </div>
    </motion.div>
  );
}

export function SimpleBentoSection({ onToast }: BentoSectionProps) {
  const [uatView, setUatView] = useState<"uat" | "coverage">("uat");
  const [roleIdx, setRoleIdx] = useState(0);
  const [guardOn, setGuardOn] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChartBar, setActiveChartBar] = useState<number | null>(null);

  // Concave "Besar -> Mengecil -> Besar" Continuous Logo Marquee (No background on logos)
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(false);
  const offsetRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      const track = trackRef.current;
      const viewport = viewportRef.current;

      if (track && viewport) {
        const halfWidth = track.scrollWidth / 2;
        if (!pausedRef.current && halfWidth > 0) {
          offsetRef.current -= dt * 0.055;
          if (Math.abs(offsetRef.current) >= halfWidth) {
            offsetRef.current += halfWidth;
          }
          track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }

        const vpRect = viewport.getBoundingClientRect();
        const vpCenter = vpRect.left + vpRect.width / 2;
        const maxDist = Math.max(1, vpRect.width / 2);

        itemRefs.current.forEach((el) => {
          if (!el) return;
          const r = el.getBoundingClientRect();
          const itemCenter = r.left + r.width / 2;
          const normDist = Math.min(
            1,
            Math.abs(itemCenter - vpCenter) / maxDist,
          );
          const scale = 0.72 + Math.pow(normDist, 1.35) * 0.44;
          el.style.transform = `scale(${scale.toFixed(3)})`;
        });
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects.slice(0, 3);
    return projects
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 3);
  }, [searchQuery]);

  const gaugePct = uatView === "uat" ? 84 : 100;
  const gaugeOffset = 251.2 * (1 - gaugePct / 100);

  const marqueeItems = [
    ...PARTNER_LOGOS,
    ...PARTNER_LOGOS,
    ...PARTNER_LOGOS,
    ...PARTNER_LOGOS,
  ];

  return (
    <>
      {/* Logo Ticker — Raw enlarged logos (NO background circle), besar-mengecil-besar, grayscale -> color on hover */}
      <section
        id="logos"
        className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-12 sm:py-14 px-5 sm:px-8 md:px-14"
      >
        <FadeOnScroll tone="secondary" className="mb-7 flex items-center justify-between">
          <p className="text-[12.5px] font-medium">
            Shipped products &amp; mentored developers at
          </p>
          <span className="text-[11px] font-mono hidden sm:inline">
            2022 &ndash; 2026
          </span>
        </FadeOnScroll>

        <div
          ref={viewportRef}
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
          className="relative w-full overflow-hidden py-5"
        >
          <div
            ref={trackRef}
            className="flex items-center gap-8 sm:gap-12 will-change-transform w-max"
          >
            {marqueeItems.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                title={item.name}
                className="group w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center shrink-0 cursor-pointer"
              >
                {item.logo ? (
                  <SafeImage
                    src={item.logo}
                    alt={item.name}
                    compact
                    fallbackClassName="rounded-2xl"
                    className="w-full h-full object-contain grayscale contrast-125 dark:brightness-110 group-hover:grayscale-0 transition-all duration-300"
                  />
                ) : (
                  <svg
                    viewBox="0 0 64 64"
                    className="w-20 h-20 sm:w-24 sm:h-24 text-[var(--text-primary)] grayscale group-hover:text-sky-500 group-hover:grayscale-0 transition-all duration-300"
                    fill="none"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="25"
                      stroke="currentColor"
                      strokeWidth="4.2"
                    />
                    <path
                      d="M21 24L32 41L43 24"
                      stroke="currentColor"
                      strokeWidth="4.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Statement OUTSIDE + Scrollable Interactive Bento Container INSIDE */}
      <section
        id="bento"
        className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
      >
        <FadeOnScroll
          as="h2"
          className="font-display text-[26px] sm:text-[34px] lg:text-[40px] font-medium tracking-[-0.025em] leading-[1.2] max-w-[920px] mb-10 sm:mb-12"
        >
          I build user-centered interfaces with React &amp; Next.js, then stress-test every flow with structured test plans, exploratory testing, and formal defect reports.
        </FadeOnScroll>

        {/* Scrollable 1-Viewport Container holding white interactive Bento Cards */}
        <div className="rounded-[28px] border border-[var(--border-card)] bg-[var(--bg-tile)]/70 p-4 sm:p-6 max-h-[460px] sm:max-h-[500px] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Widget 1: STLC Test Execution Receipt */}
            <InteractiveBentoCard className="md:col-span-4 p-5">
              <div className="bg-[var(--bg-subtle)] rounded-2xl p-4 border border-[var(--border-card)] text-[11.5px] space-y-2">
                <div className="flex justify-between text-[var(--text-muted)] font-mono text-[10px] uppercase pb-1 border-b border-[var(--border-card)]">
                  <span>STLC Audit Summary</span>
                  <span>QA Log</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  <span>GRAHCIS Setup Item</span>
                  <span className="font-mono font-medium text-[var(--text-primary)]">
                    154 Cases
                  </span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  <span>Saucedemo E2E Flows</span>
                  <span className="font-mono font-medium text-[var(--text-primary)]">
                    30+ Cases
                  </span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  <span>Defects Documented</span>
                  <span className="font-mono text-rose-500 font-medium">
                    33 Bugs
                  </span>
                </div>
                <div className="border-t border-dashed border-[var(--border-card)] pt-2 flex justify-between font-semibold text-[var(--text-primary)]">
                  <span>STI Alumni UAT</span>
                  <span className="font-mono">84% Score</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound("success");
                  onToast(
                    "QA execution log verified (GRAHCIS + Saucedemo + UAT)!",
                  );
                }}
                className="btn-pill-secondary mt-3 w-full py-2 text-[11.5px] font-medium"
              >
                Print QA receipt
              </button>
            </InteractiveBentoCard>

            {/* Widget 2: UAT Satisfaction Circular Gauge */}
            <InteractiveBentoCard
              className="md:col-span-4 p-5 items-center text-center"
              delay={0.05}
            >
              <div className="relative w-32 h-32 flex items-center justify-center my-1 mx-auto">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-neutral-200 dark:text-neutral-800"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray="251.2"
                    strokeDashoffset={gaugeOffset}
                    className="text-[var(--text-primary)] transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-[var(--text-primary)]">
                    {gaugePct}%
                  </span>
                  <span className="text-[9.5px] text-[var(--text-muted)]">
                    {uatView === "uat" ? "75 UAT Users" : "28 Features"}
                  </span>
                </div>
              </div>
              <div className="w-full flex items-center justify-between text-[11px] text-[var(--text-secondary)] px-1">
                <div className="text-left">
                  <span className="text-[var(--text-muted)] block text-[10px]">
                    Rating
                  </span>
                  <strong>{uatView === "uat" ? "Sangat Baik" : "Explored"}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSound("toggle");
                    setUatView((v) => (v === "uat" ? "coverage" : "uat"));
                  }}
                  className="btn-pill-secondary px-3 py-1 text-[11px] font-medium"
                >
                  {uatView === "uat" ? "See Scope" : "See UAT"}
                </button>
                <div className="text-right">
                  <span className="text-[var(--text-muted)] block text-[10px]">
                    Project
                  </span>
                  <strong>{uatView === "uat" ? "STI Alumni" : "GRAHCIS"}</strong>
                </div>
              </div>
            </InteractiveBentoCard>

            {/* Widget 3: Multi-User Role Verification Matrix */}
            <InteractiveBentoCard
              className="md:col-span-4 p-5 items-center text-center"
              delay={0.1}
            >
              <div className="w-12 h-12 rounded-full border border-dashed border-neutral-400/50 flex items-center justify-center mt-1 mx-auto">
                <div className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center text-[var(--text-primary)]">
                  <Lock className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="my-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Role-Based QA Matrix
                </span>
                <p className="text-[11.5px] text-[var(--text-secondary)] mt-1 min-h-[34px] leading-snug">
                  {TEST_ROLES[roleIdx].note}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 w-full">
                {TEST_ROLES.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setRoleIdx(i);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[10.5px] border transition-all hover:-translate-y-0.5 ${
                      roleIdx === i
                        ? "bg-[#111111] dark:bg-white text-white dark:text-[#111111] border-transparent"
                        : "bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <span className="mt-2 text-[10.5px] font-mono text-[var(--text-muted)] block">
                Status: {TEST_ROLES[roleIdx].status}
              </span>
            </InteractiveBentoCard>

            {/* Widget 4: Test Case Coverage Trajectory */}
            <InteractiveBentoCard className="md:col-span-6 p-6" delay={0.06}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Exploratory &amp; Manual QA Milestone Progression
                  </div>
                  <div className="flex items-baseline gap-5 mt-1.5">
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] block">
                        Test Cases
                      </span>
                      <strong className="text-base font-bold font-mono">
                        184+
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] block">
                        Bugs Logged
                      </span>
                      <strong className="text-base font-bold font-mono">
                        33
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-500 block">
                        Critical Caught
                      </span>
                      <strong className="text-base font-bold font-mono text-emerald-500">
                        100%
                      </strong>
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[10.5px] font-mono">
                  STLC
                </span>
              </div>
              <svg viewBox="0 0 360 95" className="w-full h-24 mt-4 overflow-visible">
                <path
                  d="M10 80 L95 62 L180 46 L260 22"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  fill="none"
                  className="text-[var(--text-primary)]"
                />
                <path
                  d="M260 22 L345 12"
                  stroke="#10B981"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  fill="none"
                />
                <circle
                  cx="95"
                  cy="62"
                  r="4"
                  fill="#111111"
                  stroke="white"
                  strokeWidth="1.5"
                />
                <circle
                  cx="180"
                  cy="46"
                  r="4"
                  fill="#111111"
                  stroke="white"
                  strokeWidth="1.5"
                />
                <circle
                  cx="260"
                  cy="22"
                  r="5"
                  fill="#10B981"
                  stroke="white"
                  strokeWidth="1.5"
                />
              </svg>
            </InteractiveBentoCard>

            {/* Widget 5: Severity Breakdown Bars */}
            <InteractiveBentoCard className="md:col-span-6 p-6" delay={0.12}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    GRAHCIS &amp; Saucedemo{" "}
                    <span className="font-normal text-[var(--text-muted)]">
                      &middot; Findings
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)]">
                    {activeChartBar !== null
                      ? `Selected module bar #${activeChartBar + 1}`
                      : "Hover bars to inspect positive / negative / bug ratios"}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)]">
                    28 Features
                  </div>
                  <div className="text-[10.5px] font-mono text-rose-500">
                    24 Bugs (GRAHCIS)
                  </div>
                </div>
              </div>
              <div className="h-24 mt-4 flex items-end justify-between gap-1.5 px-1">
                {[42, 58, 48, 72, 36, 84, 66, 52, 92, 74, 44, 88].map((h, i) => (
                  <div
                    key={i}
                    onMouseEnter={() => setActiveChartBar(i)}
                    onMouseLeave={() => setActiveChartBar(null)}
                    style={{ height: `${h}%` }}
                    className={`flex-1 rounded-sm transition-colors duration-200 cursor-pointer ${
                      i % 4 === 1
                        ? "bg-rose-500/80 hover:bg-rose-500"
                        : "bg-emerald-500/80 hover:bg-emerald-500"
                    }`}
                  />
                ))}
              </div>
            </InteractiveBentoCard>

            {/* Widget 6: Interactive Guard Toggle + Live Project Search */}
            <InteractiveBentoCard
              className="md:col-span-5 p-6 items-center justify-center gap-4"
              delay={0.08}
            >
              <div className="flex flex-col items-center justify-center gap-4 h-full">
                <button
                  type="button"
                  onClick={() => {
                    playSound("toggle");
                    setGuardOn((v) => !v);
                  }}
                  aria-pressed={guardOn}
                  className={`w-24 h-12 rounded-full p-1.5 transition-colors duration-300 flex items-center shadow-inner ${
                    guardOn
                      ? "bg-emerald-500 justify-end"
                      : "bg-neutral-400 justify-start"
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 32 }}
                    className="w-9 h-9 rounded-full bg-white shadow-md block"
                  />
                </button>
                <span className="text-[11.5px] font-mono text-[var(--text-muted)] text-center">
                  {guardOn
                    ? "Positive + Negative Edge Cases: ACTIVE"
                    : "Happy-Path Only: NOT RECOMMENDED"}
                </span>
              </div>
            </InteractiveBentoCard>

            <InteractiveBentoCard className="md:col-span-7 p-6" delay={0.14}>
              <div className="bg-[var(--bg-card)] rounded-full px-4 py-2 border border-[var(--border-card)] flex items-center gap-2 text-xs mb-3">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Quick search Isna's projects (e.g. GRAHCIS, Next.js, QA)..."
                  className="w-full bg-transparent text-[12px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-[10.5px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    ESC
                  </button>
                )}
              </div>
              <div className="bg-[var(--bg-card)] rounded-2xl p-2.5 border border-[var(--border-card)] space-y-1 text-[12px]">
                {filteredSearch.length === 0 ? (
                  <div className="px-3 py-2 text-[var(--text-muted)]">
                    No matching project found.
                  </div>
                ) : (
                  filteredSearch.map((proj, idx) => (
                    <Link
                      key={proj.slug}
                      href={`/projects/${proj.slug}`}
                      onClick={() => playSound("click")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                        idx === 0
                          ? "bg-[var(--bg-tile)] font-medium text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-tile)]/60"
                      }`}
                    >
                      <span className="truncate pr-2">
                        {proj.title}
                        <span className="text-[10.5px] text-[var(--text-muted)] font-normal ml-2 uppercase font-mono">
                          {proj.category}
                        </span>
                      </span>
                      {idx === 0 ? (
                        <Check className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-45" />
                      )}
                    </Link>
                  ))
                )}
              </div>
            </InteractiveBentoCard>
          </div>
        </div>
      </section>
    </>
  );
}
