"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bug, CheckCircle2, RotateCcw, Code2 } from "lucide-react";
import { playSound } from "@/lib/sound";
import { FadeOnScroll } from "@/components/simple/fade-on-scroll";

interface ExperimentsSectionProps {
  onToast: (msg: string) => void;
}

type JustifyVal = "start" | "center" | "end";
type AlignVal = "start" | "center" | "end";

export function SimpleExperimentsSection({
  onToast,
}: ExperimentsSectionProps) {
  // 1. Bug Hunter Mini-Game State (Testing)
  const [foundBugs, setFoundBugs] = useState<string[]>([]);
  const totalBugs = 3;

  const toggleBug = (id: string, label: string) => {
    if (foundBugs.includes(id)) return;
    const next = [...foundBugs, id];
    setFoundBugs(next);
    if (next.length === totalBugs) {
      playSound("trick");
      onToast("All 3 defects logged! Ready for triage.");
    } else {
      playSound("success");
      onToast(`Logged bug #${next.length}: ${label}`);
    }
  };

  // 2. Flexbox Alignment Challenge State (Web Dev)
  const [justify, setJustify] = useState<JustifyVal>("start");
  const [align, setAlign] = useState<AlignVal>("start");
  const [targetPos, setTargetPos] = useState<{ j: JustifyVal; a: AlignVal }>({
    j: "center",
    a: "end",
  });

  const isAligned = justify === targetPos.j && align === targetPos.a;

  const randomizeFlexTarget = () => {
    const opts: JustifyVal[] = ["start", "center", "end"];
    const nextJ = opts[Math.floor(Math.random() * opts.length)];
    const nextA = opts[Math.floor(Math.random() * opts.length)];
    setTargetPos({
      j: nextJ === justify && nextA === align ? "end" : nextJ,
      a: nextA,
    });
    playSound("pop");
  };

  // 3. Exploratory QA Timer State (Testing)
  const [secondsLeft, setSecondsLeft] = useState(45 * 60 - 1);
  const [timerRunning, setTimerRunning] = useState(true);
  const [charterType, setCharterType] = useState<"Smoke" | "Edge" | "Regression">("Edge");

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const flexClassMap: Record<JustifyVal, string> = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
  };
  const alignClassMap: Record<AlignVal, string> = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
  };

  return (
    <section
      id="experiments"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
    >
      <FadeOnScroll className="flex items-end justify-between gap-4 mb-10">
        <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
          Interactive Playground
        </h2>
        <span className="text-[11.5px] font-mono text-[var(--text-muted)] hidden sm:inline">
          Web Dev &amp; QA Mini-Games
        </span>
      </FadeOnScroll>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mini-Game 1: Bug Hunter Challenge (Testing) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex flex-col justify-between"
        >
          <div>
            <div className="h-[225px] rounded-2xl bg-[#141416] p-4 flex flex-col justify-between border border-neutral-800 text-white select-none">
              <div className="flex items-center justify-between text-[10.5px] font-mono text-neutral-400">
                <span className="inline-flex items-center gap-1">
                  <Bug className="w-3 h-3 text-rose-400" />
                  <span>Spot 3 UI/Logic Bugs</span>
                </span>
                <span
                  className={
                    foundBugs.length === totalBugs
                      ? "text-emerald-400 font-semibold"
                      : "text-amber-300"
                  }
                >
                  {foundBugs.length}/{totalBugs} Found
                </span>
              </div>

              {/* Buggy Mini Checkout Card */}
              <div className="rounded-xl bg-[#1E1E22] border border-white/10 p-3 space-y-2 text-[11px]">
                {/* Bug 1: Clipped/Typo Header */}
                <button
                  type="button"
                  onClick={() => toggleBug("typo", "Broken UI label & overflow")}
                  className={`w-full text-left px-2 py-1 rounded-md border transition-colors ${
                    foundBugs.includes("typo")
                      ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                      : "border-transparent hover:border-rose-400/50 bg-black/25 text-neutral-300"
                  }`}
                >
                  {foundBugs.includes("typo") ? (
                    <span>&#10003; Defect #1: Header truncation fixed</span>
                  ) : (
                    <span className="block truncate">
                      Checkuot Sumary — Item Qty: -1 (Click!)
                    </span>
                  )}
                </button>

                {/* Bug 2: Wrong Math */}
                <button
                  type="button"
                  onClick={() => toggleBug("math", "Incorrect total calculation")}
                  className={`w-full flex justify-between px-2 py-1 rounded-md border transition-colors font-mono ${
                    foundBugs.includes("math")
                      ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                      : "border-transparent hover:border-rose-400/50 bg-black/25 text-neutral-300"
                  }`}
                >
                  <span>$12 + $8 =</span>
                  <span>{foundBugs.includes("math") ? "$20 ✓" : "$25 !"}</span>
                </button>

                {/* Bug 3: Disabled Pay Button */}
                <button
                  type="button"
                  onClick={() =>
                    toggleBug("disabled", "Submit button stuck disabled")
                  }
                  className={`w-full py-1.5 rounded-lg font-medium text-center border transition-colors ${
                    foundBugs.includes("disabled")
                      ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-300"
                      : "border-white/10 bg-white/10 text-neutral-400 hover:border-rose-400/60"
                  }`}
                >
                  {foundBugs.includes("disabled")
                    ? "Bug #3 Logged: Stuck Disabled ✓"
                    : "Pay Now (Unresponsive?)"}
                </button>
              </div>
            </div>

            <FadeOnScroll>
              <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
                Bug Hunter Mini-Game
              </h3>
              <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                Click the broken UI labels, wrong total calculation, and unresponsive button to log all 3 QA defects.
              </p>
            </FadeOnScroll>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setFoundBugs([]);
              }}
              className="btn-pill-secondary px-4 py-1.5 text-[12px] font-medium inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset bugs</span>
            </button>
          </div>
        </motion.div>

        {/* Mini-Game 2: Flexbox Alignment Challenge (Web Development) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex flex-col justify-between"
        >
          <div>
            <div className="h-[225px] rounded-2xl bg-[#141416] p-4 flex flex-col justify-between border border-neutral-800 text-white">
              <div className="flex items-center justify-between text-[10.5px] font-mono text-neutral-400">
                <span className="inline-flex items-center gap-1">
                  <Code2 className="w-3 h-3 text-sky-400" />
                  <span>CSS Flex Sandbox</span>
                </span>
                {isAligned ? (
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Aligned!
                  </span>
                ) : (
                  <span>Match dashed target</span>
                )}
              </div>

              {/* Live Canvas */}
              <div className="relative h-24 rounded-xl bg-[#1E1E22] border border-white/10 p-2 overflow-hidden">
                {/* Target Ghost */}
                <div
                  className={`absolute inset-2 flex ${flexClassMap[targetPos.j]} ${alignClassMap[targetPos.a]} pointer-events-none`}
                >
                  <div className="w-7 h-7 rounded-lg border-2 border-dashed border-sky-400/70" />
                </div>

                {/* User Flex Box */}
                <div
                  className={`relative w-full h-full flex ${flexClassMap[justify]} ${alignClassMap[align]}`}
                >
                  <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    className={`w-7 h-7 rounded-lg shadow-md ${
                      isAligned ? "bg-emerald-400" : "bg-white"
                    }`}
                  />
                </div>
              </div>

              {/* Axis Controls */}
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <div className="flex items-center gap-1">
                  <span className="text-neutral-500">J:</span>
                  {(["start", "center", "end"] as JustifyVal[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setJustify(v);
                      }}
                      className={`px-1.5 py-0.5 rounded ${
                        justify === v
                          ? "bg-white text-black font-semibold"
                          : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {v[0].toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-neutral-500">A:</span>
                  {(["start", "center", "end"] as AlignVal[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setAlign(v);
                      }}
                      className={`px-1.5 py-0.5 rounded ${
                        align === v
                          ? "bg-sky-400 text-black font-semibold"
                          : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {v[0].toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <FadeOnScroll delay={0.05}>
              <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
                Flexbox Alignment Lab
              </h3>
              <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                Frontend layout mini-game: toggle <code className="font-mono text-[11.5px]">justify</code> &amp; <code className="font-mono text-[11.5px]">align</code> axes to snap the block onto the target.
              </p>
            </FadeOnScroll>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={randomizeFlexTarget}
              className="btn-pill-secondary px-4 py-1.5 text-[12px] font-medium"
            >
              New target
            </button>
          </div>
        </motion.div>

        {/* Mini-Game 3: Exploratory QA Sprint Timer (Testing) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="flex flex-col justify-between"
        >
          <div>
            <div className="h-[225px] rounded-2xl bg-[#141416] p-5 flex flex-col items-center justify-between text-center border border-neutral-800">
              <div className="flex items-center gap-1.5">
                {(["Smoke", "Edge", "Regression"] as const).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setCharterType(tag);
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-colors ${
                      charterType === tag
                        ? "bg-white text-black font-semibold"
                        : "bg-white/10 text-neutral-400 hover:text-white"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="bg-[#F5F5F7] text-neutral-900 rounded-xl px-4 py-3 w-full max-w-[235px] shadow-md">
                <div className="text-[9.5px] text-neutral-500 mb-1">
                  {charterType} Exploratory Charter
                </div>
                <div className="font-mono text-xl font-bold tracking-wider">
                  {hrs} : {mins} : {secs}
                </div>
                <div className="text-[8.5px] text-neutral-400 uppercase tracking-widest mt-0.5">
                  Hours &nbsp; Minutes &nbsp; Seconds
                </div>
              </div>

              <span className="text-[10.5px] font-mono text-neutral-400">
                Session-Based Test Management
              </span>
            </div>

            <FadeOnScroll delay={0.1}>
              <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
                Exploratory QA Timer
              </h3>
              <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                Time-boxed charter runner for structured exploratory testing across Smoke, Edge, and Regression passes.
              </p>
            </FadeOnScroll>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound("toggle");
                setTimerRunning((r) => !r);
              }}
              className="btn-pill-secondary px-4 py-1.5 text-[12px] font-medium"
            >
              {timerRunning ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("pop");
                setSecondsLeft(45 * 60);
                setTimerRunning(true);
                onToast(`${charterType} QA timer reset to 45:00!`);
              }}
              className="btn-pill-secondary px-4 py-1.5 text-[12px] font-medium"
            >
              Reset 45m
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
