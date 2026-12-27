"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowUpRight, MapPin, CloudSun, Sun, Cloud, CloudDrizzle, CloudRain } from "lucide-react";
import { RainCanvas } from "@/components/simple/rain-canvas";
import { IsnaAvatar3D } from "@/components/simple/avatar-3d";
import { HoldWaveButton } from "@/components/simple/hold-wave-button";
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

const WEATHER_LABELS: Record<WeatherStage, string> = {
  partlyCloudy: "Partly Cloudy",
  sunny: "Sunny",
  overcast: "Overcast",
  drizzle: "Drizzle",
  rain: "Rain",
};

const WEATHER_ICONS: Record<WeatherStage, React.ReactNode> = {
  partlyCloudy: <CloudSun className="w-3.5 h-3.5" />,
  sunny: <Sun className="w-3.5 h-3.5" />,
  overcast: <Cloud className="w-3.5 h-3.5" />,
  drizzle: <CloudDrizzle className="w-3.5 h-3.5" />,
  rain: <CloudRain className="w-3.5 h-3.5" />,
};

export function SimpleHeroSection({
  onOpenCallModal,
}: {
  onOpenCallModal?: () => void;
} = {}) {
  const [cycleIdx, setCycleIdx] = useState(0);
  const [isBlurring, setIsBlurring] = useState(false);
  const [weatherIdx, setWeatherIdx] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);

  const heroRef = useRef<HTMLElement>(null);

  // Vertical scroll-driven parallax (downward depth, zero horizontal mouse jitter)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const skyParallaxY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const cloudParallaxY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const darkCloudParallaxY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const heroContentParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  useEffect(() => {
    const onScroll = () => setHasScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
      ref={heroRef}
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-center pt-16 sm:pt-28 pb-10 sm:pb-20 overflow-hidden border-b border-[var(--border-grid)]"
    >
      {/* 1a. Blue Sky Atmosphere (Strongest during "berawan putih & langit biru") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: blueSkyOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-sky-300/45 via-sky-100/30 to-transparent" />
      </motion.div>

      {/* 1b. Corner Spotlight Glare & Directional Diagonal Beams (Strongest during "cerah cahaya sorot") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: beamOpacity }}
        transition={{ duration: 3.6, ease: "easeInOut" }}
        style={{ y: skyParallaxY }}
        className="pointer-events-none absolute inset-0"
      >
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
      </motion.div>

      {/* 2. Overcast Gloomy Sky Wash (for Overcast -> Drizzle -> Rain) */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: overcastWashOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-400/50 via-slate-300/20 to-transparent"
      />

      {/* 3a. Crisp Fluffy White Clouds ("berawan putih & langit biru") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: whiteCloudOpacity }}
        transition={{ duration: 3.4, ease: "easeInOut" }}
        style={{ y: cloudParallaxY }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[320px] overflow-hidden"
      >
        {/* Left Defined White Cumulus Cluster */}
        <motion.div
          animate={{ x: ["-4%", "5%", "-4%"] }}
          transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-10 left-[6%] sm:left-[12%] w-[260px] h-[105px]"
        >
          <div className="absolute left-10 top-2 w-24 h-16 rounded-full bg-white/95 blur-md" />
          <div className="absolute left-2 top-6 w-20 h-14 rounded-full bg-white/90 blur-md" />
          <div className="absolute left-24 top-5 w-24 h-14 rounded-full bg-white/90 blur-md" />
          <div className="absolute left-6 top-9 w-36 h-10 rounded-full bg-white/95 blur-lg" />
        </motion.div>

        {/* Right Defined White Cumulus Cluster */}
        <motion.div
          animate={{ x: ["5%", "-6%", "5%"] }}
          transition={{ duration: 38, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-6 right-[10%] sm:right-[18%] w-[340px] h-[125px]"
        >
          <div className="absolute left-14 top-1 w-32 h-20 rounded-full bg-white/95 blur-md" />
          <div className="absolute left-3 top-7 w-24 h-16 rounded-full bg-white/90 blur-md" />
          <div className="absolute left-32 top-6 w-28 h-16 rounded-full bg-white/90 blur-md" />
          <div className="absolute left-8 top-11 w-48 h-12 rounded-full bg-white/95 blur-lg" />
        </motion.div>

        {/* Center High Cloud Puff */}
        <motion.div
          animate={{ x: ["-3%", "4%", "-3%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
          className="hidden sm:block absolute top-14 left-[42%] w-[210px] h-[80px]"
        >
          <div className="absolute left-6 top-1 w-24 h-14 rounded-full bg-white/85 blur-md" />
          <div className="absolute left-16 top-4 w-24 h-12 rounded-full bg-white/80 blur-md" />
        </motion.div>
      </motion.div>

      {/* 3b. Heavy Gray/Slate Rain Clouds ("mendung -> grimis -> hujan") */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: darkCloudOpacity }}
        transition={{ duration: 3.2, ease: "easeInOut" }}
        style={{ y: darkCloudParallaxY }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[320px] overflow-hidden"
      >
        <motion.div
          animate={{ x: ["-5%", "5%", "-5%"] }}
          transition={{ duration: 34, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-2 left-[2%] w-[440px] h-[135px] rounded-full blur-2xl bg-slate-400/55"
        />
        <motion.div
          animate={{ x: ["6%", "-6%", "6%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-6 right-[4%] w-[520px] h-[150px] rounded-full blur-2xl bg-slate-500/50"
        />
        <motion.div
          animate={{ x: ["-4%", "4%", "-4%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-[28%] w-[500px] h-[125px] rounded-full blur-3xl bg-slate-400/60"
        />
      </motion.div>

      {/* 4. Dynamic Fine Rain & Water Splash Canvas */}
      <RainCanvas intensity={rainIntensity} />

      {/* Hero Grid (Vertical scroll parallax only; side texts stay still on mouse move) */}
      <motion.div
        style={{ y: heroContentParallaxY, opacity: heroContentOpacity }}
        className="relative z-10 max-w-[1400px] w-full mx-auto px-5 sm:px-10 md:px-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-12 lg:gap-8 my-auto"
      >
        {/* Left Column: Enlarged Role Title + Pill Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1"
        >
          <div className="min-h-[56px] sm:min-h-[112px] flex items-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.h1
                key={cycleIdx}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-[26px] sm:text-[38px] lg:text-[42px] xl:text-[48px] font-medium tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)]"
              >
                {TITLES_CYCLE[cycleIdx]}
              </motion.h1>
            </AnimatePresence>
          </div>

          <div className="mt-4 sm:mt-8 flex flex-wrap sm:flex-nowrap items-center justify-center lg:justify-start gap-2">
            <HoldWaveButton
              label="About me"
              holdingLabel="Keep holding"
              targetId="about"
            />

            <motion.a
              href="#works"
              onClick={() => playSound("click")}
              whileHover="hover"
              whileTap={{ scale: 0.96 }}
              initial="rest"
              animate="rest"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-black/15 bg-white/80 px-5 sm:px-6 py-3 text-[13.5px] sm:text-[14px] font-medium text-[#111111] whitespace-nowrap transition-colors duration-300"
            >
              {/* Expanding dark circle fill from bottom-left on hover */}
              <motion.span
                aria-hidden="true"
                variants={{
                  rest: { scale: 0, opacity: 0 },
                  hover: { scale: 3.6, opacity: 1 },
                }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute left-4 bottom-0 w-16 h-16 rounded-full bg-[#111111]"
              />
              {/* Vertical label slot flip */}
              <span className="relative z-10 h-[1.25em] overflow-hidden inline-flex flex-col">
                <motion.span
                  variants={{
                    rest: { y: "0%" },
                    hover: { y: "-100%" },
                  }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  See my work
                </motion.span>
                <motion.span
                  variants={{
                    rest: { y: "0%" },
                    hover: { y: "-100%" },
                  }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="text-white"
                  aria-hidden="true"
                >
                  See my work
                </motion.span>
              </span>
              <motion.span
                variants={{
                  rest: { rotate: 0, color: "#111111" },
                  hover: { rotate: 45, color: "#FFFFFF" },
                }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 inline-flex"
              >
                <ArrowUpRight className="w-4 h-4" />
              </motion.span>
            </motion.a>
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
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-2 sm:space-y-4 text-[14px] sm:text-[17px] lg:text-[17.5px] leading-[1.55] sm:leading-[1.65] text-[var(--text-secondary)] order-3"
        >
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-[13px] sm:text-[15px]">
            <span>Hi, I&apos;m {personalInfo.name}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Jakarta
            </span>
          </div>

          <div className="min-h-[60px] sm:min-h-[86px] max-w-[340px] sm:max-w-[440px] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={cycleIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.42, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="text-[var(--text-primary)] font-normal"
              >
                {BIOS_CYCLE[cycleIdx]}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="hidden sm:block pt-1 space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">
              10+ web &amp; mobile products · 180+ test cases written
            </p>
            <p className="text-[var(--text-muted)] text-[14px] sm:text-[14.5px]">
              STLC, exploratory testing, React, Next.js &amp; Laravel
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Interactive Weather Stage Pill (bottom-left of Hero) */}
      <button
        type="button"
        onClick={() => {
          playSound("click");
          setWeatherIdx((prev) => (prev + 1) % WEATHER_ORDER.length);
        }}
        title="Click to cycle Hero weather"
        className="hidden sm:inline-flex absolute bottom-6 left-6 z-20 items-center gap-1.5 rounded-full liquid-glass px-3 py-1.5 text-[11px] font-medium text-[var(--text-primary)]/85 hover:text-[var(--text-primary)] hover:scale-[1.03] active:scale-[0.97] transition-all cursor-pointer"
      >
        {WEATHER_ICONS[stage]}
        <span>Jakarta</span>
        <span className="opacity-45">&middot;</span>
        <span>{WEATHER_LABELS[stage]}</span>
      </button>

      {/* Minimal Scroll Cue (fades out once scrolling begins) */}
      <AnimatePresence>
        {!hasScrolled && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1.5 text-[var(--text-muted)]"
          >
            <span className="text-[9.5px] font-mono uppercase tracking-[0.18em] opacity-70">
              Scroll
            </span>
            <motion.span
              animate={{ scaleY: [0.65, 1, 0.65], opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: "50% 0%" }}
              className="block w-px h-6 bg-[var(--text-primary)]/50 rounded-full"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
