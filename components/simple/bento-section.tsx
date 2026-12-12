"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Lock, Search, Check, ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/lib/data";
import { playSound } from "@/lib/sound";

interface BentoSectionProps {
  onToast: (msg: string) => void;
  onSelectProject: (project: Project) => void;
}

const PARTNER_LOGOS = [
  { name: "SRLand Properties", logo: "/logo/srland.png", short: "SRLand" },
  { name: "Teknik Elektro UDINUS", logo: "/logo/udinus.png", short: "UDINUS" },
  { name: "Leolit Games", logo: "/logo/leolit-games.png", short: "Leolit" },
  { name: "Bengkel Koding", logo: "/logo/bengkelkoding.png", short: "Bengkel Koding" },
  { name: "DNCC Semarang", logo: null, short: "DNCC" },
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

export function SimpleBentoSection({
  onToast,
  onSelectProject,
}: BentoSectionProps) {
  const [uatView, setUatView] = useState<"uat" | "coverage">("uat");
  const [roleIdx, setRoleIdx] = useState(0);
  const [guardOn, setGuardOn] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChartBar, setActiveChartBar] = useState<number | null>(null);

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

  return (
    <>
      {/* Logo Ticker */}
      <section
        id="logos"
        className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-10 sm:py-12 px-5 sm:px-8 md:px-14 overflow-hidden"
      >
        <div className="mb-6 flex items-center justify-between">
          <p className="text-[12px] font-medium text-[var(--text-muted)]">
            Shipped products &amp; mentored developers at
          </p>
          <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
            2022 &ndash; 2026
          </span>
        </div>

        <div className="relative w-full overflow-hidden py-1">
          <div className="animate-marquee flex items-center gap-5 sm:gap-7">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex items-center gap-5 sm:gap-7 shrink-0"
              >
                {PARTNER_LOGOS.map((item) => (
                  <div
                    key={`${dup}-${item.name}`}
                    title={item.name}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#111111] dark:bg-neutral-900 border border-white/10 text-white flex flex-col items-center justify-center p-4 hover:scale-105 transition-transform gap-1.5"
                  >
                    {item.logo ? (
                      <img
                        src={item.logo}
                        alt={item.name}
                        className="w-9 h-9 object-contain rounded-md bg-white/95 p-1"
                      />
                    ) : (
                      <span className="font-display font-bold text-[15px] tracking-tight">
                        DNCC
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-neutral-300 text-center leading-tight">
                      {item.short}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Statement & Multi-Widget Interactive Bento */}
      <section
        id="bento"
        className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
      >
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[26px] sm:text-[34px] lg:text-[40px] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)] max-w-[900px] mb-12 sm:mb-14"
        >
          I build user-centered interfaces with React &amp; Next.js, then stress-test every flow with structured test plans, exploratory testing, and formal defect reports.
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Widget 1: STLC Test Execution Receipt */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="md:col-span-4 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-5 flex flex-col justify-between"
          >
            <div className="bg-[var(--bg-card)] rounded-2xl p-4 border border-[var(--border-card)] shadow-2xs text-[11.5px] space-y-2">
              <div className="flex justify-between text-[var(--text-muted)] font-mono text-[10px] uppercase pb-1 border-b border-[var(--border-card)]">
                <span>STLC Audit Summary</span>
                <span>QA Log</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GRAHCIS Setup Item</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  154 Cases
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Saucedemo E2E Flows</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  30+ Cases
                </span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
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
                onToast("QA execution log verified (GRAHCIS + Saucedemo + UAT)!");
              }}
              className="mt-3 w-full py-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[11.5px] font-medium text-[var(--text-primary)] hover:opacity-80 transition-opacity active:scale-95"
            >
              Print QA receipt
            </button>
          </motion.div>

          {/* Widget 2: UAT Satisfaction Circular Gauge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="md:col-span-4 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-5 flex flex-col items-center justify-between text-center"
          >
            <div className="relative w-32 h-32 flex items-center justify-center my-1">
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
                className="px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[11px] font-medium text-[var(--text-primary)] hover:opacity-80"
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
          </motion.div>

          {/* Widget 3: Multi-User Role Verification Matrix (Saucedemo) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="md:col-span-4 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-5 flex flex-col items-center justify-between text-center"
          >
            <div className="w-12 h-12 rounded-full border border-dashed border-neutral-400/50 flex items-center justify-center mt-1">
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
                  className={`px-2.5 py-1 rounded-lg font-mono text-[10.5px] border transition-colors ${
                    roleIdx === i
                      ? "bg-[#111111] dark:bg-white text-white dark:text-[#111111] border-transparent"
                      : "bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-card)]"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <span className="mt-2 text-[10.5px] font-mono text-[var(--text-muted)]">
              Status: {TEST_ROLES[roleIdx].status}
            </span>
          </motion.div>

          {/* Widget 4: Test Case Coverage Trajectory */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="md:col-span-6 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-6 flex flex-col justify-between"
          >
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
          </motion.div>

          {/* Widget 5: Severity Breakdown Bars (GRAHCIS + Saucedemo) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="md:col-span-6 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-6 flex flex-col justify-between"
          >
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
                  className={`flex-1 rounded-sm transition-all cursor-pointer ${
                    i % 4 === 1
                      ? "bg-rose-500/85 hover:bg-rose-500"
                      : "bg-emerald-500/85 hover:bg-emerald-500"
                  }`}
                />
              ))}
            </div>
          </motion.div>

          {/* Widget 6: Interactive Guard Toggle + Live Project Search */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="md:col-span-5 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-6 flex flex-col items-center justify-center gap-4"
          >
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="md:col-span-7 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-6 flex flex-col justify-between"
          >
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
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      onSelectProject(proj);
                    }}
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
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
