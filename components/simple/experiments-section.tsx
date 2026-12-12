"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";

interface ExperimentsSectionProps {
  onToast: (msg: string) => void;
}

export function SimpleExperimentsSection({
  onToast,
}: ExperimentsSectionProps) {
  const [discTilt, setDiscTilt] = useState({ rx: 0, ry: 0, scale: 1 });
  const [spinCount, setSpinCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60 - 1);
  const [timerRunning, setTimerRunning] = useState(true);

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

  return (
    <section
      id="experiments"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
    >
      <div className="flex items-end justify-between gap-4 mb-10">
        <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
          Interactive Experiments
        </h2>
        <span className="text-[11.5px] font-mono text-[var(--text-muted)] hidden sm:inline">
          Motion &amp; QA Micro-Labs
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Experiment 1: 3D Turntable */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex flex-col justify-between"
        >
          <div>
            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                setDiscTilt({
                  rx: Math.round(-y * 36),
                  ry: Math.round(x * 36),
                  scale: 1.06,
                });
              }}
              onMouseLeave={() => setDiscTilt({ rx: 0, ry: 0, scale: 1 })}
              onClick={() => {
                playSound("pop");
                setSpinCount((c) => c + 1);
              }}
              className="perspective-container h-[210px] rounded-2xl bg-[#141416] p-6 flex flex-col items-center justify-center relative overflow-hidden cursor-pointer select-none border border-neutral-800"
            >
              <div
                style={{
                  transform: `rotateY(${discTilt.ry}deg) rotateX(${discTilt.rx}deg) rotateZ(${spinCount * 180}deg) scale(${discTilt.scale})`,
                }}
                className="turntable-card w-28 h-28 rounded-full bg-gradient-to-tr from-neutral-900 via-neutral-700 to-neutral-800 border border-white/15 shadow-2xl flex items-center justify-center relative"
              >
                <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-neutral-200 text-neutral-900 flex items-center justify-center text-[10px] font-bold">
                    3D
                  </div>
                </div>
                <div className="w-1 h-12 bg-neutral-400 rounded-full absolute -right-2 -top-2 rotate-12" />
              </div>
              <span className="mt-3 text-[11px] text-neutral-400">
                Hover to tilt &middot; Click to spin
              </span>
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
              3D Interactive Turntable
            </h3>
            <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Pointer-reactive CSS 3D depth with spring easing — the same tactile physics powering my interactive avatar.
            </p>
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                playSound("pop");
                setSpinCount((c) => c + 1);
                onToast("Tilt your cursor over the 3D disc above!");
              }}
              className="px-4 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] text-[12px] font-medium border border-[var(--border-card)] shadow-2xs transition-all"
            >
              Spin disc
            </button>
          </div>
        </motion.div>

        {/* Experiment 2: Conic Glow AI Prompt */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex flex-col justify-between"
        >
          <div>
            <div className="h-[210px] rounded-2xl bg-[#141416] p-6 flex flex-col items-center justify-center border border-neutral-800">
              <div className="glow-border-wrap w-full max-w-[240px]">
                <div className="relative z-10 bg-[#1C1C20] rounded-full px-4 py-2 flex items-center justify-between text-[11.5px] text-neutral-300">
                  <span>Ask about GRAHCIS QA...</span>
                  <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center text-[10px] font-bold">
                    &uarr;
                  </span>
                </div>
              </div>
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
              Glow-Border Prompt UI
            </h3>
            <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Hardware-accelerated conic border motion built for lightweight interactive AI &amp; portfolio Q&amp;A drawers.
            </p>
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                document
                  .getElementById("ask-ai")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-4 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] text-[12px] font-medium border border-[var(--border-card)] shadow-2xs transition-all"
            >
              Give it a try
            </button>
          </div>
        </motion.div>

        {/* Experiment 3: Exploratory QA Sprint Timer */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="flex flex-col justify-between"
        >
          <div>
            <div className="h-[210px] rounded-2xl bg-[#141416] p-6 flex flex-col items-center justify-center text-center border border-neutral-800">
              <div className="bg-[#F5F5F7] text-neutral-900 rounded-xl px-4 py-3 w-full max-w-[235px] shadow-md">
                <div className="text-[9.5px] text-neutral-500 mb-1">
                  Exploratory QA Session Box
                </div>
                <div className="font-mono text-xl font-bold tracking-wider">
                  {hrs} : {mins} : {secs}
                </div>
                <div className="text-[8.5px] text-neutral-400 uppercase tracking-widest mt-0.5">
                  Hours &nbsp; Minutes &nbsp; Seconds
                </div>
              </div>
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
              Exploratory QA Timer
            </h3>
            <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
              Time-boxed charter timer inspired by session-based exploratory testing for mapping edge cases &amp; bugs.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound("toggle");
                setTimerRunning((r) => !r);
              }}
              className="px-4 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] text-[12px] font-medium border border-[var(--border-card)] shadow-2xs transition-all"
            >
              {timerRunning ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("pop");
                setSecondsLeft(45 * 60);
                setTimerRunning(true);
                onToast("Exploratory QA timer reset to 45:00!");
              }}
              className="px-4 py-1.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-secondary)] text-[12px] font-medium border border-[var(--border-card)] shadow-2xs transition-all"
            >
              Reset 45m
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
