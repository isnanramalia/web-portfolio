"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { RainCanvas } from "@/components/simple/rain-canvas";
import { IsnaAvatar3D } from "@/components/simple/avatar-3d";
import { personalInfo } from "@/lib/data";
import { playSound } from "@/lib/sound";

const TITLES_CYCLE = [
  "QA Practitioner & Tester",
  "Frontend Web Developer",
  "I Build It. Then I Break It.",
];

const BIOS_CYCLE = [
  "Frontend developer with hands-on QA practice. I write test plans, test cases, and bug reports — and understand the code I'm testing.",
  "Building responsive React & Next.js interfaces backed by structured STLC verification, exploratory testing, and UAT.",
  "From system architecture in Laravel & TypeScript to 154+ exploratory test cases — shipping software that holds up under real users.",
];

const HERO_HINTS = [
  "Hi! I'm Isna — drag me to spin in 3D or scroll down!",
  "Psst! Move your cursor — my 3D eyes & head follow you.",
  "Click me for a wink & watch me transform as you scroll!",
];

export function SimpleHeroSection() {
  const [cycleIdx, setCycleIdx] = useState(0);
  const [isBlurring, setIsBlurring] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);

  useEffect(() => {
    const cycleTimer = setInterval(() => {
      setIsBlurring(true);
      setTimeout(() => {
        setCycleIdx((prev) => (prev + 1) % TITLES_CYCLE.length);
        setIsBlurring(false);
      }, 340);
    }, 4800);

    return () => clearInterval(cycleTimer);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-center pt-24 sm:pt-28 pb-16 sm:pb-20 overflow-hidden"
    >
      {/* Atmospheric Mist Gradient */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[94vw] max-w-[1280px] h-[380px] rounded-full bg-gradient-to-b from-slate-200/55 via-sky-100/25 to-transparent dark:from-slate-800/35 dark:via-sky-900/15 blur-3xl"
      />

      <RainCanvas />

      {/* Subtle Horizon Silhouette & Waterline Tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-sky-200/35 via-sky-100/15 to-transparent dark:from-sky-500/10 dark:via-transparent"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-8 sm:h-11 text-[var(--border-grid)] opacity-75"
      >
        <path
          d="M0 44 L140 34 L250 40 L410 26 L560 39 L720 30 L890 41 L1060 22 L1220 36 L1360 28 L1440 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      {/* Enlarged Full-Screen Hero Grid */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-10 lg:gap-6">
        {/* Left Column: Enlarged Blur-Morph Role Title + Tightly Grouped Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1"
        >
          <div className="min-h-[100px] sm:min-h-[135px] lg:min-h-[160px] flex items-center">
            <h1
              className={`blur-morph font-display text-[36px] sm:text-[48px] lg:text-[54px] xl:text-[64px] font-medium tracking-[-0.03em] leading-[1.06] text-[var(--text-primary)] ${
                isBlurring ? "blurring" : ""
              }`}
            >
              {TITLES_CYCLE[cycleIdx]}
            </h1>
          </div>

          <div className="mt-8 flex flex-wrap sm:flex-nowrap items-center justify-center lg:justify-start gap-1.5">
            <a
              href="#about"
              onClick={() => playSound("click")}
              className="about-wave-pill btn-pill-secondary px-5 sm:px-6 py-3 text-[14px] sm:text-[15px] font-medium whitespace-nowrap"
            >
              About me
            </a>

            <a
              href="#works"
              onClick={() => playSound("click")}
              className="btn-pill-secondary px-5 sm:px-6 py-3 text-[14px] sm:text-[15px] font-medium inline-flex items-center gap-1.5 group whitespace-nowrap"
            >
              <span>See my work</span>
              <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>

        {/* Center Column: Real 3D WebGL Hijab Avatar + sebg.ch Speech Bubble */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col justify-center items-center order-1 lg:order-2 relative"
        >
          <motion.div
            key={hintIdx}
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
            className="mb-1 px-4 py-2 rounded-2xl bg-[var(--bg-card)] border border-[#111111] dark:border-white/30 text-[12px] sm:text-[13px] font-medium text-[var(--text-primary)] tactile-bubble max-w-[300px] text-center"
          >
            {HERO_HINTS[hintIdx]}
          </motion.div>

          <IsnaAvatar3D
            mood="welcome"
            size="hero"
            interactive3D={true}
            onClick={() => setHintIdx((i) => (i + 1) % HERO_HINTS.length)}
          />
        </motion.div>

        {/* Right Column: Enlarged Intro Bio */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4 text-[15.5px] sm:text-[17px] lg:text-[18px] leading-[1.65] text-[var(--text-secondary)] order-3"
        >
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-[14.5px] sm:text-[15.5px]">
            <span>Hi, I&apos;m {personalInfo.name}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Semarang
            </span>
          </div>

          <p
            className={`blur-morph text-[var(--text-primary)] font-normal max-w-[440px] ${
              isBlurring ? "blurring" : ""
            }`}
          >
            {BIOS_CYCLE[cycleIdx]}
          </p>

          <div className="pt-1 space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)] text-[15px] sm:text-[16.5px]">
              10+ web &amp; mobile products · 180+ test cases written
            </p>
            <p className="text-[var(--text-muted)] text-[14px] sm:text-[15px]">
              STLC, exploratory testing, React, Next.js &amp; Laravel
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
