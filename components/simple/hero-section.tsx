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

// a. berawan putih & langit biru -> b. cerah cahaya sorot -> c. langit mendung -> d. grimis -> e. hujan
type WeatherStage = "partlyCloudy" | "sunny" | "overcast" | "drizzle" | "rain";
const WEATHER_ORDER: WeatherStage[] = [
  "partlyCloudy",
  "sunny",
  "overcast",
  "drizzle",
  "rain",
];

const STAGE_DURATIONS: Record<WeatherStage, number> = {
  partlyCloudy: 12000,
  sunny: 28000,
  overcast: 11000,
  drizzle: 11000,
  rain: 13000,
};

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

const NIGHT_MOTES = [
  "top-[14%] left-[14%]",
  "top-[22%] left-[34%]",
  "top-[12%] left-[56%]",
  "top-[28%] left-[72%]",
  "top-[18%] right-[26%]",
  "top-[36%] left-[18%]",
  "top-[26%] right-[12%]",
  "top-[42%] right-[22%]",
  "top-[32%] left-[44%]",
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

  // 5-stage seasonal cycle: partlyCloudy -> sunny (extended) -> overcast -> drizzle -> rain
  useEffect(() => {
    const currentStage = WEATHER_ORDER[weatherIdx];
    const weatherTimer = setTimeout(() => {
      setWeatherIdx((prev) => (prev + 1) % WEATHER_ORDER.length);
    }, STAGE_DURATIONS[currentStage]);
    return () => clearTimeout(weatherTimer);
  }, [weatherIdx]);

  const isDark = mounted && resolvedTheme === "dark";
  const stage = WEATHER_ORDER[weatherIdx];

  // Clear blue sky visibility (strong in partlyCloudy, soft warm sky in sunny)
  const blueSkyOpacity =
    stage === "partlyCloudy" ? 1 : stage === "sunny" ? 0.45 : 0;

  // Corner sun / spotlight glare & beams (brightest in sunny)
  const beamOpacity =
    stage === "sunny"
      ? 1
      : stage === "partlyCloudy"
        ? 0.28
        : stage === "overcast"
          ? 0.08
          : 0.04;

  // Clouds visibility & darkness (fluffy white in partlyCloudy, heavy slate-gray in overcast/drizzle/rain)
  const whiteCloudOpacity =
    stage === "partlyCloudy" ? 1 : stage === "sunny" ? 0.35 : 0;
  const darkCloudOpacity =
    stage === "overcast"
      ? 0.88
      : stage === "drizzle"
        ? 0.94
        : stage === "rain"
          ? 1
          : 0;

  // Gloomy overcast sky wash
  const overcastWashOpacity =
    stage === "overcast"
      ? 0.58
      : stage === "drizzle"
        ? 0.68
        : stage === "rain"
          ? 0.82
          : 0;

  // Rain intensity (0 -> 0 -> 0 -> 0.36 drizzle -> 0.95 rain)
  const rainIntensity =
    stage === "drizzle" ? 0.36 : stage === "rain" ? 0.96 : 0;

  // Mini garden: hidden when cloudy/blue sky, grows once sunny corner light appears
  const gardenGrowth = stage === "partlyCloudy" ? 0 : 1;
  const gardenOpacity =
    stage === "partlyCloudy"
      ? 0
      : stage === "sunny"
        ? 0.96
        : stage === "overcast"
          ? 0.7
          : stage === "drizzle"
            ? 0.56
            : 0.44;

  // Subtle puddle buildup (dry -> dry -> dry -> damp 7px -> puddle 20px)
  const waterHeight =
    stage === "rain" ? 20 : stage === "drizzle" ? 7 : 0;
  const waterOpacity =
    stage === "rain" ? 0.78 : stage === "drizzle" ? 0.32 : 0;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-center pt-24 sm:pt-28 pb-16 sm:pb-20 overflow-hidden"
    >
      {/* 1a. Blue Sky Atmosphere (Strongest during "berawan putih & langit biru") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: blueSkyOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
      >
        {!isDark ? (
          <div className="absolute inset-0 bg-gradient-to-b from-sky-300/45 via-sky-100/30 to-transparent" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-sky-950/60 via-slate-900/25 to-transparent" />
        )}
      </motion.div>

      {/* 1b. Corner Spotlight Glare & Directional Diagonal Beams (Strongest during "cerah cahaya sorot") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: beamOpacity }}
        transition={{ duration: 3.6, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
      >
        {!isDark ? (
          <>
            {/* Light Mode: Gentle Warm Yellow Corner Sun Glare */}
            <div
              className="absolute -top-24 -right-24 w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 72% 28%, rgba(255,253,240,0.68) 0%, rgba(254,240,138,0.34) 26%, rgba(253,230,138,0.12) 52%, transparent 74%)",
                filter: "blur(12px)",
              }}
            />

            {/* Directional Diagonal Sunbeams */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "conic-gradient(from 0deg at 102% -2%, transparent 0deg, transparent 192deg, rgba(254,240,138,0.24) 197deg, transparent 204deg, rgba(253,230,138,0.18) 210deg, transparent 217deg, rgba(254,240,138,0.26) 223deg, transparent 231deg, rgba(253,230,138,0.2) 238deg, transparent 246deg, rgba(254,240,138,0.14) 252deg, transparent 262deg, transparent 360deg)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at 100% 0%, black 0%, rgba(0,0,0,0.82) 38%, rgba(0,0,0,0.28) 62%, transparent 84%)",
                maskImage:
                  "radial-gradient(ellipse at 100% 0%, black 0%, rgba(0,0,0,0.82) 38%, rgba(0,0,0,0.28) 62%, transparent 84%)",
                filter: "blur(8px)",
              }}
            />
          </>
        ) : (
          <>
            {/* Dark Mode: Crisp White Corner Spotlight Glare */}
            <div
              className="absolute -top-24 -right-24 w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 72% 28%, rgba(255,255,255,0.9) 0%, rgba(241,245,249,0.44) 22%, rgba(203,213,225,0.15) 48%, transparent 74%)",
                filter: "blur(12px)",
              }}
            />

            {/* Directional White Spotlight Shafts */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "conic-gradient(from 0deg at 102% -2%, transparent 0deg, transparent 192deg, rgba(255,255,255,0.22) 197deg, transparent 204deg, rgba(241,245,249,0.16) 210deg, transparent 217deg, rgba(255,255,255,0.26) 223deg, transparent 231deg, rgba(226,232,240,0.2) 238deg, transparent 246deg, rgba(255,255,255,0.14) 252deg, transparent 262deg, transparent 360deg)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at 100% 0%, black 0%, rgba(0,0,0,0.85) 36%, rgba(0,0,0,0.3) 60%, transparent 84%)",
                maskImage:
                  "radial-gradient(ellipse at 100% 0%, black 0%, rgba(0,0,0,0.85) 36%, rgba(0,0,0,0.3) 60%, transparent 84%)",
                filter: "blur(7px)",
              }}
            />

            {NIGHT_MOTES.map((pos, idx) => (
              <span
                key={idx}
                className={`absolute ${pos} w-1 h-1 rounded-full bg-slate-200/55 animate-pulse`}
                style={{ animationDelay: `${idx * 420}ms` }}
              />
            ))}
          </>
        )}
      </motion.div>

      {/* 2. Overcast Gloomy Sky Wash (for Overcast -> Drizzle -> Rain) */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: overcastWashOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-400/50 via-slate-300/20 to-transparent dark:from-slate-950/75 dark:via-slate-900/35 dark:to-transparent"
      />

      {/* 3a. Crisp Fluffy White Clouds ("berawan putih & langit biru") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: whiteCloudOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[320px] overflow-hidden"
      >
        {/* Left Defined White Cumulus Cluster */}
        <motion.div
          animate={{ x: ["-4%", "5%", "-4%"] }}
          transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-10 left-[6%] sm:left-[12%] w-[260px] h-[105px]"
        >
          <div className="absolute left-10 top-2 w-24 h-16 rounded-full bg-white/95 dark:bg-slate-200/25 blur-md" />
          <div className="absolute left-2 top-6 w-20 h-14 rounded-full bg-white/90 dark:bg-slate-200/20 blur-md" />
          <div className="absolute left-24 top-5 w-24 h-14 rounded-full bg-white/90 dark:bg-slate-200/20 blur-md" />
          <div className="absolute left-6 top-9 w-36 h-10 rounded-full bg-white/95 dark:bg-slate-200/25 blur-lg" />
        </motion.div>

        {/* Right Defined White Cumulus Cluster */}
        <motion.div
          animate={{ x: ["5%", "-6%", "5%"] }}
          transition={{ duration: 38, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-6 right-[10%] sm:right-[18%] w-[340px] h-[125px]"
        >
          <div className="absolute left-14 top-1 w-32 h-20 rounded-full bg-white/95 dark:bg-slate-200/25 blur-md" />
          <div className="absolute left-3 top-7 w-24 h-16 rounded-full bg-white/90 dark:bg-slate-200/20 blur-md" />
          <div className="absolute left-32 top-6 w-28 h-16 rounded-full bg-white/90 dark:bg-slate-200/20 blur-md" />
          <div className="absolute left-8 top-11 w-48 h-12 rounded-full bg-white/95 dark:bg-slate-200/25 blur-lg" />
        </motion.div>

        {/* Center High Cloud Puff */}
        <motion.div
          animate={{ x: ["-3%", "4%", "-3%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
          className="hidden sm:block absolute top-14 left-[42%] w-[210px] h-[80px]"
        >
          <div className="absolute left-6 top-1 w-24 h-14 rounded-full bg-white/85 dark:bg-slate-200/20 blur-md" />
          <div className="absolute left-16 top-4 w-24 h-12 rounded-full bg-white/80 dark:bg-slate-200/18 blur-md" />
        </motion.div>
      </motion.div>

      {/* 3b. Heavy Gray/Slate Rain Clouds ("mendung -> grimis -> hujan") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: darkCloudOpacity }}
        transition={{ duration: 3.2, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[320px] overflow-hidden"
      >
        <motion.div
          animate={{ x: ["-5%", "5%", "-5%"] }}
          transition={{ duration: 34, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-2 left-[2%] w-[440px] h-[135px] rounded-full blur-2xl bg-slate-400/55 dark:bg-slate-700/65"
        />
        <motion.div
          animate={{ x: ["6%", "-6%", "6%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-6 right-[4%] w-[520px] h-[150px] rounded-full blur-2xl bg-slate-500/50 dark:bg-slate-800/75"
        />
        <motion.div
          animate={{ x: ["-4%", "4%", "-4%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-[28%] w-[500px] h-[125px] rounded-full blur-3xl bg-slate-400/60 dark:bg-slate-800/70"
        />
      </motion.div>

      {/* 4. Dynamic Fine Rain & Water Splash Canvas */}
      <RainCanvas intensity={rainIntensity} />

      {/* 5. Taman Mini at Bottom of Hero (Hidden in blue sky clouds, grows when sunlight arrives) */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: gardenOpacity, scaleY: gardenGrowth }}
        style={{ transformOrigin: "50% 100%" }}
        transition={{ duration: 2.8, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2]"
      >
        <svg
          viewBox="0 0 1440 52"
          preserveAspectRatio="none"
          className="w-full h-9 sm:h-12 block"
        >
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

      {/* 6. Gradual Subtle Rain Puddle / Water Layer at Bottom */}
      <motion.div
        aria-hidden="true"
        animate={{ height: waterHeight, opacity: waterOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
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
        {(stage === "drizzle" || stage === "rain") && (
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

      {/* Hero Grid (Enlarged Scale Across All Columns) */}
      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-6 sm:px-10 md:px-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 sm:gap-12 lg:gap-8">
        {/* Left Column: Enlarged Role Title + Pill Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1"
        >
          <div className="min-h-[82px] sm:min-h-[112px] flex items-center">
            <h1
              className={`blur-morph font-display text-[30px] sm:text-[38px] lg:text-[42px] xl:text-[48px] font-medium tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)] ${
                isBlurring ? "blurring" : ""
              }`}
            >
              {TITLES_CYCLE[cycleIdx]}
            </h1>
          </div>

          <div className="mt-8 flex flex-wrap sm:flex-nowrap items-center justify-center lg:justify-start gap-2">
            <a
              href="#about"
              onClick={() => playSound("click")}
              className="about-wave-pill btn-pill-secondary px-5 sm:px-6 py-3 text-[13.5px] sm:text-[14px] font-medium whitespace-nowrap"
            >
              About me
            </a>

            <a
              href="#works"
              onClick={() => playSound("click")}
              className="btn-pill-secondary px-5 sm:px-6 py-3 text-[13.5px] sm:text-[14px] font-medium inline-flex items-center gap-1.5 group whitespace-nowrap"
            >
              <span>See my work</span>
              <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>

        {/* Center Column: Large Static Avatar (only eyes track cursor) */}
        <div className="lg:col-span-4 flex flex-col justify-center items-center order-1 lg:order-2 relative">
          <IsnaAvatar3D
            mood="welcome"
            size="hero"
            interactive3D={false}
            clickable={false}
            floating={false}
          />
        </div>

        {/* Right Column: Enlarged Intro Bio */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4 text-[15.5px] sm:text-[17px] lg:text-[17.5px] leading-[1.65] text-[var(--text-secondary)] order-3"
        >
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-[14.5px] sm:text-[15px]">
            <span>Hi, I&apos;m {personalInfo.name}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              Jakarta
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
            <p className="font-semibold text-[var(--text-primary)]">
              10+ web &amp; mobile products · 180+ test cases written
            </p>
            <p className="text-[var(--text-muted)] text-[14px] sm:text-[14.5px]">
              STLC, exploratory testing, React, Next.js &amp; Laravel
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
