"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Download, MapPin } from "lucide-react";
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
  "Hi! I'm Isna — scroll down and I'll show you around.",
  "Psst! Move your cursor — my eyes follow you.",
  "Click me anytime for a wink & watch me change as you scroll!",
];

const SCRAMBLE_CHARS = "/&08Z%?@VNVG9VKY6D5BBL11B#$*+";

export function SimpleHeroSection() {
  const [cycleIdx, setCycleIdx] = useState(0);
  const [displayTitle, setDisplayTitle] = useState(TITLES_CYCLE[0]);
  const [isBlurring, setIsBlurring] = useState(false);
  const [aboutHover, setAboutHover] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);

  useEffect(() => {
    let scrambleInterval: ReturnType<typeof setInterval>;

    const runScramble = (target: string) => {
      let iteration = 0;
      setIsBlurring(true);
      setTimeout(() => setIsBlurring(false), 220);

      clearInterval(scrambleInterval);
      scrambleInterval = setInterval(() => {
        setDisplayTitle(
          target
            .split("")
            .map((char, index) => {
              if (char === " ") return " ";
              if (index < iteration) return target[index];
              return SCRAMBLE_CHARS[
                Math.floor(Math.random() * SCRAMBLE_CHARS.length)
              ];
            })
            .join(""),
        );
        if (iteration >= target.length) {
          clearInterval(scrambleInterval);
        }
        iteration += 0.65;
      }, 24);
    };

    runScramble(TITLES_CYCLE[0]);
    const cycleTimer = setInterval(() => {
      setCycleIdx((prev) => {
        const next = (prev + 1) % TITLES_CYCLE.length;
        runScramble(TITLES_CYCLE[next]);
        return next;
      });
    }, 5200);

    return () => {
      clearInterval(cycleTimer);
      clearInterval(scrambleInterval);
    };
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[85vh] sm:min-h-[92vh] flex flex-col justify-center pt-20 sm:pt-28 pb-16 overflow-hidden"
    >
      <RainCanvas />

      {/* Subtle horizon waterline tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-sky-200/45 via-sky-100/20 to-transparent dark:from-sky-500/10 dark:via-transparent"
      />

      <div className="relative z-10 max-w-[1160px] w-full mx-auto px-5 sm:px-8 md:px-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-5 sm:gap-8 lg:gap-6">
        {/* Left Column: Scramble Role Title + Pill Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[11px] font-medium text-[var(--text-secondary)] mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Seeking QA &amp; Frontend Roles</span>
          </div>

          <div className="min-h-[76px] sm:min-h-[94px] flex items-center">
            <h1
              className={`blur-morph font-display text-[30px] sm:text-[36px] xl:text-[40px] font-medium tracking-[-0.03em] leading-[1.12] text-[var(--text-primary)] ${
                isBlurring ? "blurring" : ""
              }`}
            >
              {displayTitle}
            </h1>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
            <a
              href="#about"
              onMouseEnter={() => setAboutHover(true)}
              onMouseLeave={() => setAboutHover(false)}
              onClick={() => playSound("click")}
              className="px-5 py-2.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] text-[13px] font-medium border border-[var(--border-card)] shadow-2xs transition-all active:scale-95 min-w-[118px] text-center"
            >
              {aboutHover ? "Keep reading" : "About me"}
            </a>

            <a
              href="#works"
              onClick={() => playSound("click")}
              className="px-5 py-2.5 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-tile)] text-[var(--text-primary)] text-[13px] font-medium border border-[var(--border-card)] shadow-2xs inline-flex items-center gap-1.5 transition-all active:scale-95 group"
            >
              <span>See my work</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>

            <a
              href={personalInfo.cvUrl}
              download
              onClick={() => playSound("pop")}
              className="px-4 py-2.5 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CV</span>
            </a>
          </div>
        </motion.div>

        {/* Center Column: Interactive 3D Hijab Avatar + sebg.ch-style Speech Bubble */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col justify-center items-center order-1 lg:order-2 relative"
        >
          {/* Floating Speech Bubble */}
          <motion.div
            key={hintIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2 px-3.5 py-1.5 rounded-2xl bg-[var(--bg-card)] border border-[#111111] dark:border-white/30 text-[11.5px] font-medium text-[var(--text-primary)] tactile-bubble max-w-[260px] text-center"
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

        {/* Right Column: Intro Bio ("Hi, I'm Isna") */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-3.5 text-[14px] leading-[1.65] text-[var(--text-secondary)] order-3"
        >
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-[13px]">
            <span>Hi, I&apos;m {personalInfo.name}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Semarang
            </span>
          </div>

          <p
            className={`blur-morph text-[var(--text-primary)] font-normal max-w-[380px] ${
              isBlurring ? "blurring" : ""
            }`}
          >
            {BIOS_CYCLE[cycleIdx]}
          </p>

          <div className="pt-1 space-y-1.5">
            <p className="font-medium text-[var(--text-primary)]">
              10+ web &amp; mobile products · 180+ test cases written
            </p>
            <p className="text-[var(--text-muted)] text-[13px]">
              STLC, exploratory testing, React, Next.js &amp; Laravel
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
