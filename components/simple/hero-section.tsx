"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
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

type WeatherStage = "clear" | "cloudy" | "overcast" | "rain";
const WEATHER_ORDER: WeatherStage[] = ["clear", "cloudy", "overcast", "rain"];

const GARDEN_FLOWERS = [
  { x: 42, h: 20, c: "#F472B6" },
  { x: 118, h: 15, c: "#FBBF24" },
  { x: 205, h: 24, c: "#38BDF8" },
  { x: 292, h: 17, c: "#A78BFA" },
  { x: 386, h: 22, c: "#FB7185" },
  { x: 482, h: 16, c: "#34D399" },
  { x: 576, h: 21, c: "#F472B6" },
  { x: 678, h: 16, c: "#FBBF24" },
  { x: 774, h: 24, c: "#38BDF8" },
  { x: 876, h: 18, c: "#A78BFA" },
  { x: 968, h: 22, c: "#FB7185" },
  { x: 1066, h: 16, c: "#34D399" },
  { x: 1168, h: 23, c: "#F472B6" },
  { x: 1264, h: 17, c: "#FBBF24" },
  { x: 1362, h: 21, c: "#38BDF8" },
];

export function SimpleHeroSection() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [cycleIdx, setCycleIdx] = useState(0);
  const [isBlurring, setIsBlurring] = useState(false);
  const [weatherIdx, setWeatherIdx] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  // Slower, gentle seasonal weather progression (~12.5s per stage)
  useEffect(() => {
    const weatherTimer = setInterval(() => {
      setWeatherIdx((prev) => (prev + 1) % WEATHER_ORDER.length);
    }, 12500);
    return () => clearInterval(weatherTimer);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const stage = WEATHER_ORDER[weatherIdx];

  const sunMoonOpacity =
    stage === "clear" ? 1 : stage === "cloudy" ? 0.62 : stage === "overcast" ? 0.18 : 0.06;
  const cloudOpacity =
    stage === "clear" ? 0.1 : stage === "cloudy" ? 0.56 : stage === "overcast" ? 0.84 : 0.94;
  const overcastWashOpacity =
    stage === "clear" ? 0 : stage === "cloudy" ? 0.16 : stage === "overcast" ? 0.48 : 0.68;
  const rainIntensity =
    stage === "clear" ? 0 : stage === "cloudy" ? 0.12 : stage === "overcast" ? 0.34 : 0.95;

  // Mini garden blooms brightest when clear/sunny; softens gently when raining
  const gardenOpacity =
    stage === "clear" ? 0.95 : stage === "cloudy" ? 0.8 : stage === "overcast" ? 0.6 : 0.45;

  // Gradual restrained puddle water at bottom (0px -> 4px -> 11px -> 21px)
  const waterHeight =
    stage === "clear" ? 0 : stage === "cloudy" ? 4 : stage === "overcast" ? 11 : 21;
  const waterOpacity =
    stage === "clear" ? 0 : stage === "cloudy" ? 0.18 : stage === "overcast" ? 0.45 : 0.78;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-center pt-24 sm:pt-28 pb-16 sm:pb-20 overflow-hidden"
    >
      {/* 1. Seasonal Sky & Sun / Moon Atmosphere */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: sunMoonOpacity }}
        transition={{ duration: 4.2, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
      >
        {!isDark ? (
          <>
            {/* Sunny Light Mode: Warm Sunbeams & Golden Sun */}
            <div
              className="absolute -top-32 right-[-6%] w-[540px] h-[540px] rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(253,230,138,0.65) 0%, rgba(254,243,199,0.28) 45%, transparent 75%)",
              }}
            />
            <div className="absolute top-12 right-[8%] sm:right-[12%] w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-amber-200 via-yellow-100 to-amber-50/40 blur-[2px] opacity-85" />
            <div
              className="absolute -top-10 right-[4%] w-[420px] h-[480px] opacity-30 rotate-[-24deg]"
              style={{
                background:
                  "linear-gradient(180deg, rgba(253,230,138,0.45) 0%, rgba(254,243,199,0.12) 55%, transparent 100%)",
                filter: "blur(24px)",
              }}
            />
          </>
        ) : (
          <>
            {/* Dark Mode: Luminous Moon, Halo & Twinkling Stars */}
            <div
              className="absolute -top-28 right-[-4%] w-[480px] h-[480px] rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(186,230,253,0.26) 0%, rgba(165,180,252,0.12) 45%, transparent 75%)",
              }}
            />
            <div className="absolute top-14 right-[8%] sm:right-[13%] w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-slate-100 via-slate-200 to-slate-400/70 shadow-[0_0_55px_rgba(186,230,253,0.35)] opacity-90" />
            {[
              "top-[14%] left-[14%]",
              "top-[22%] left-[34%]",
              "top-[12%] left-[56%]",
              "top-[28%] left-[72%]",
              "top-[18%] right-[26%]",
              "top-[36%] left-[18%]",
            ].map((pos, idx) => (
              <span
                key={idx}
                className={`absolute ${pos} w-1 h-1 rounded-full bg-slate-200/70 animate-pulse`}
                style={{ animationDelay: `${idx * 450}ms` }}
              />
            ))}
          </>
        )}
      </motion.div>

      {/* 2. Overcast Sky Tint Wash */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: overcastWashOpacity }}
        transition={{ duration: 4.2, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-300/45 via-slate-200/20 to-transparent dark:from-slate-900/65 dark:via-slate-800/30 dark:to-transparent"
      />

      {/* 3. Drifting Layered Clouds */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: cloudOpacity }}
        transition={{ duration: 4.2, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[340px] overflow-hidden"
      >
        <motion.div
          animate={{ x: ["-6%", "6%", "-6%"] }}
          transition={{ duration: 36, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute top-6 left-[4%] w-[420px] h-[130px] rounded-full blur-2xl ${
            stage === "overcast" || stage === "rain"
              ? "bg-slate-400/45 dark:bg-slate-700/55"
              : "bg-white/80 dark:bg-slate-600/35"
          }`}
        />
        <motion.div
          animate={{ x: ["8%", "-8%", "8%"] }}
          transition={{ duration: 42, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute top-14 right-[6%] w-[520px] h-[150px] rounded-full blur-2xl ${
            stage === "overcast" || stage === "rain"
              ? "bg-slate-400/50 dark:bg-slate-700/60"
              : "bg-slate-100/85 dark:bg-slate-600/40"
          }`}
        />
        <motion.div
          animate={{ x: ["-4%", "5%", "-4%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute top-2 left-[32%] w-[480px] h-[120px] rounded-full blur-3xl ${
            stage === "overcast" || stage === "rain"
              ? "bg-slate-500/40 dark:bg-slate-800/65"
              : "bg-white/75 dark:bg-slate-700/30"
          }`}
        />
      </motion.div>

      {/* 4. Dynamic Rain Canvas */}
      <RainCanvas intensity={rainIntensity} />

      {/* 5. Taman Mini at Bottom of Hero (Visible & lush in Sunny/Clear, softens in Rain) */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: gardenOpacity }}
        transition={{ duration: 3.5, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2]"
      >
        <svg
          viewBox="0 0 1440 52"
          preserveAspectRatio="none"
          className="w-full h-9 sm:h-12 block"
        >
          {/* Gentle rolling turf edge */}
          <path
            d="M0 52 L0 44 Q180 34 360 43 T720 40 T1080 43 T1440 39 L1440 52 Z"
            fill={isDark ? "rgba(34, 197, 94, 0.14)" : "rgba(74, 222, 128, 0.22)"}
          />
          <path
            d="M0 44 Q180 34 360 43 T720 40 T1080 43 T1440 39"
            fill="none"
            stroke={isDark ? "rgba(134, 239, 172, 0.28)" : "rgba(22, 163, 74, 0.28)"}
            strokeWidth="1.2"
          />

          {/* Mini grass tufts & wildflowers */}
          {GARDEN_FLOWERS.map((fl, idx) => {
            const topY = 44 - fl.h;
            return (
              <g key={idx}>
                <path
                  d={`M${fl.x - 10} 46 Q${fl.x - 13} 36 ${fl.x - 16} 31`}
                  stroke={isDark ? "rgba(134, 239, 172, 0.36)" : "rgba(34, 197, 94, 0.42)"}
                  strokeWidth="1.3"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d={`M${fl.x + 8} 46 Q${fl.x + 11} 37 ${fl.x + 14} 32`}
                  stroke={isDark ? "rgba(134, 239, 172, 0.36)" : "rgba(34, 197, 94, 0.42)"}
                  strokeWidth="1.3"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d={`M${fl.x} 46 Q${fl.x + (idx % 2 === 0 ? 3 : -3)} ${46 - fl.h * 0.5} ${fl.x} ${topY}`}
                  stroke={isDark ? "rgba(134, 239, 172, 0.45)" : "rgba(22, 163, 74, 0.48)"}
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                />
                <circle
                  cx={fl.x}
                  cy={topY}
                  r="3.2"
                  fill={fl.c}
                  opacity={isDark ? 0.78 : 0.85}
                />
                <circle cx={fl.x} cy={topY} r="1.2" fill="#FEF08A" />
              </g>
            );
          })}
        </svg>
      </motion.div>

      {/* 6. Gradual Subtle Rain Puddle / Water Layer at Bottom (0px -> 21px max) */}
      <motion.div
        aria-hidden="true"
        animate={{ height: waterHeight, opacity: waterOpacity }}
        transition={{ duration: 3.8, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[3] overflow-hidden"
        style={{
          background: isDark
            ? "linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(14, 116, 144, 0.3) 100%)"
            : "linear-gradient(180deg, rgba(125, 211, 252, 0.25) 0%, rgba(56, 189, 248, 0.38) 100%)",
          borderTop: isDark
            ? "1px solid rgba(186, 230, 253, 0.22)"
            : "1px solid rgba(56, 189, 248, 0.32)",
        }}
      >
        {(stage === "overcast" || stage === "rain") && (
          <div className="relative w-full h-full">
            {[15, 38, 62, 84].map((leftPct, idx) => (
              <motion.span
                key={leftPct}
                animate={{
                  scaleX: [0.4, 1.5, 1.9],
                  opacity: [0.55, 0.25, 0],
                }}
                transition={{
                  duration: 2.8,
                  delay: idx * 0.7,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                style={{ left: `${leftPct}%` }}
                className="absolute top-1.5 w-10 h-1.5 rounded-full border border-sky-400/50 dark:border-sky-200/40"
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Hero Grid */}
      <div className="relative z-10 max-w-[1320px] w-full mx-auto px-6 sm:px-10 md:px-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-10 lg:gap-8">
        {/* Left Column: Blur-Morph Role Title + Tightly Grouped Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1"
        >
          <div className="min-h-[82px] sm:min-h-[112px] flex items-center">
            <h1
              className={`blur-morph font-display text-[32px] sm:text-[42px] lg:text-[46px] xl:text-[52px] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--text-primary)] ${
                isBlurring ? "blurring" : ""
              }`}
            >
              {TITLES_CYCLE[cycleIdx]}
            </h1>
          </div>

          <div className="mt-7 flex flex-wrap sm:flex-nowrap items-center justify-center lg:justify-start gap-1.5">
            <a
              href="#about"
              onClick={() => playSound("click")}
              className="about-wave-pill btn-pill-secondary px-4 sm:px-5 py-2.5 text-[13px] font-medium whitespace-nowrap"
            >
              About me
            </a>

            <a
              href="#works"
              onClick={() => playSound("click")}
              className="btn-pill-secondary px-4 sm:px-5 py-2.5 text-[13px] font-medium inline-flex items-center gap-1.5 group whitespace-nowrap"
            >
              <span>See my work</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>

        {/* Center Column: Avatar (eyes track cursor only, not clickable in Hero) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col justify-center items-center order-1 lg:order-2 relative"
        >
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
            className="mb-2.5 px-4 py-2 rounded-2xl bg-[var(--bg-card)] border border-[#111111] dark:border-white/30 text-[12px] font-medium text-[var(--text-primary)] tactile-bubble max-w-[270px] text-center"
          >
            Hi! I&apos;m Isna — scroll down and I&apos;ll show you around.
          </motion.div>

          <IsnaAvatar3D
            mood="welcome"
            size="hero"
            interactive3D={false}
            clickable={false}
          />
        </motion.div>

        {/* Right Column: Intro Bio */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4 text-[14.5px] sm:text-[15.5px] lg:text-[16px] leading-[1.65] text-[var(--text-secondary)] order-3"
        >
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-[14px]">
            <span>Hi, I&apos;m {personalInfo.name}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Jakarta
            </span>
          </div>

          <p
            className={`blur-morph text-[var(--text-primary)] font-normal max-w-[400px] ${
              isBlurring ? "blurring" : ""
            }`}
          >
            {BIOS_CYCLE[cycleIdx]}
          </p>

          <div className="pt-1 space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">
              10+ web &amp; mobile products · 180+ test cases written
            </p>
            <p className="text-[var(--text-muted)] text-[13.5px] sm:text-[14px]">
              STLC, exploratory testing, React, Next.js &amp; Laravel
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
