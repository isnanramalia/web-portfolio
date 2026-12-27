"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Shuffle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { playSound, setSoundEnabled, subscribeSound } from "@/lib/sound";

type CoatOption = { id: string; label: string; body: string; earInner: string; cheek: string };
type HatOption = { id: "none" | "glasses" | "gradcap" | "beret" | "party" | "bowtie"; label: string };
type MoodOption = { id: "happy" | "sleepy" | "curious" | "party"; label: string };
type CollarOption = { id: string; label: string; color: string };

const COATS: CoatOption[] = [
  { id: "cream", label: "Cream", body: "#FAF7F2", earInner: "#FBCFE8", cheek: "#F9A8D4" },
  { id: "charcoal", label: "Boo Ink", body: "#26262A", earInner: "#52525B", cheek: "#F472B6" },
  { id: "milk", label: "Oat Milk", body: "#EDE6DA", earInner: "#F5D0C5", cheek: "#FCA5A5" },
  { id: "silver", label: "Silver", body: "#D4D4D8", earInner: "#E4E4E7", cheek: "#F9A8D4" },
  { id: "mocha", label: "Mocha", body: "#8C6D56", earInner: "#D6B5A0", cheek: "#FCA5A5" },
];

const HATS: HatOption[] = [
  { id: "none", label: "None" },
  { id: "glasses", label: "QA Specs" },
  { id: "beret", label: "Beret" },
  { id: "gradcap", label: "Grad Cap" },
  { id: "party", label: "Party" },
  { id: "bowtie", label: "Bowtie" },
];

const MOODS: MoodOption[] = [
  { id: "happy", label: "Happy" },
  { id: "curious", label: "Curious" },
  { id: "sleepy", label: "Sleepy" },
  { id: "party", label: "Party" },
];

const COLLARS: CollarOption[] = [
  { id: "none", label: "Off", color: "transparent" },
  { id: "ink", label: "Ink", color: "#111111" },
  { id: "sky", label: "Sky", color: "#7DD3FC" },
  { id: "rose", label: "Rose", color: "#F472B6" },
  { id: "sage", label: "Sage", color: "#6EE7B7" },
];

function InteractiveBooSvg({
  coat,
  hat,
  mood,
  collar,
  bouncing,
}: {
  coat: CoatOption;
  hat: HatOption["id"];
  mood: MoodOption["id"];
  collar: CollarOption;
  bouncing: boolean;
}) {
  const isDark = coat.id === "charcoal" || coat.id === "mocha";
  const ink = isDark ? "#FFFFFF" : "#18181B";
  const stroke = "#18181B";

  return (
    <motion.svg
      viewBox="0 0 240 230"
      className="w-[210px] sm:w-[240px] h-auto select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.12)]"
      animate={
        bouncing
          ? { scale: [1, 1.09, 0.96, 1.03, 1], y: [0, -14, 0, -4, 0] }
          : { y: [0, -3, 0] }
      }
      transition={
        bouncing
          ? { duration: 0.52, ease: "easeOut" }
          : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
      }
    >
      {/* Tail waving playfully */}
      <motion.path
        d="M174 166 Q 214 146 206 106"
        stroke={coat.body}
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
        animate={{ d: ["M174 166 Q 214 146 206 106", "M174 166 Q 218 160 212 122", "M174 166 Q 214 146 206 106"] }}
        transition={{ duration: mood === "party" ? 0.7 : 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M174 166 Q 214 146 206 106"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        animate={{ d: ["M174 166 Q 214 146 206 106", "M174 166 Q 218 160 212 122", "M174 166 Q 214 146 206 106"] }}
        transition={{ duration: mood === "party" ? 0.7 : 2.6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Rounded sitting body */}
      <ellipse cx="120" cy="166" rx="54" ry="44" fill={coat.body} stroke={stroke} strokeWidth="3.2" />

      {/* Little paws */}
      <ellipse cx="98" cy="204" rx="15" ry="9" fill={coat.body} stroke={stroke} strokeWidth="3" />
      <ellipse cx="142" cy="204" rx="15" ry="9" fill={coat.body} stroke={stroke} strokeWidth="3" />

      {/* Ears */}
      <path d="M72 94 L60 44 L104 72 Z" fill={coat.body} stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M74 86 L67 55 L95 73 Z" fill={coat.earInner} />
      <path d="M168 94 L180 44 L136 72 Z" fill={coat.body} stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M166 86 L173 55 L145 73 Z" fill={coat.earInner} />

      {/* Head */}
      <ellipse cx="120" cy="108" rx="58" ry="48" fill={coat.body} stroke={stroke} strokeWidth="3.2" />

      {/* Cheeks */}
      <ellipse cx="86" cy="118" rx="8" ry="5" fill={coat.cheek} opacity={mood === "happy" || mood === "party" ? 0.75 : 0.42} />
      <ellipse cx="154" cy="118" rx="8" ry="5" fill={coat.cheek} opacity={mood === "happy" || mood === "party" ? 0.75 : 0.42} />

      {/* Eyes by Mood */}
      {mood === "sleepy" ? (
        <>
          <path d="M90 108 Q 98 114 106 108" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M134 108 Q 142 114 150 108" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "party" ? (
        <>
          <path d="M90 110 Q 98 100 106 110" stroke={ink} strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path d="M134 110 Q 142 100 150 110" stroke={ink} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "curious" ? (
        <>
          <circle cx="98" cy="106" r="7.5" fill={ink} />
          <circle cx="100.5" cy="103.5" r="2.4" fill="#FFFFFF" />
          <circle cx="142" cy="106" r="5.5" fill={ink} />
          <circle cx="144" cy="104" r="1.8" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <circle cx="98" cy="106" r="6.4" fill={ink} />
          <circle cx="100" cy="103.5" r="2.1" fill="#FFFFFF" />
          <circle cx="142" cy="106" r="6.4" fill={ink} />
          <circle cx="144" cy="103.5" r="2.1" fill="#FFFFFF" />
        </>
      )}

      {/* Nose & Whiskers */}
      <path d="M116 115 L124 115 L120 120 Z" fill="#F472B6" />
      <path d="M112 123 Q 116 127 120 122 Q 124 127 128 123" stroke={ink} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <line x1="68" y1="114" x2="86" y2="116" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <line x1="66" y1="122" x2="85" y2="122" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <line x1="154" y1="116" x2="172" y2="114" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <line x1="155" y1="122" x2="174" y2="122" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.55" />

      {/* Collar */}
      {collar.id !== "none" && (
        <g>
          <path d="M84 146 Q 120 160 156 146" stroke={collar.color} strokeWidth="8" strokeLinecap="round" fill="none" />
          <circle cx="120" cy="158" r="5.5" fill="#FBBF24" stroke={stroke} strokeWidth="2" />
        </g>
      )}

      {/* Costume / Accessory */}
      {hat === "glasses" && (
        <g>
          <rect x="82" y="94" width="32" height="22" rx="7" fill="rgba(255,255,255,0.22)" stroke="#111111" strokeWidth="3.2" />
          <rect x="126" y="94" width="32" height="22" rx="7" fill="rgba(255,255,255,0.22)" stroke="#111111" strokeWidth="3.2" />
          <line x1="114" y1="104" x2="126" y2="104" stroke="#111111" strokeWidth="3.2" />
        </g>
      )}
      {hat === "beret" && (
        <g>
          <ellipse cx="120" cy="64" rx="46" ry="16" fill="#18181B" stroke="#111111" strokeWidth="2.5" />
          <path d="M120 48 L124 40" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {hat === "gradcap" && (
        <g>
          <polygon points="120,38 172,56 120,74 68,56" fill="#18181B" stroke="#111111" strokeWidth="2.5" />
          <path d="M158 61 L160 88" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <circle cx="160" cy="89" r="3.5" fill="#FBBF24" />
        </g>
      )}
      {hat === "party" && (
        <g>
          <polygon points="120,24 146,72 94,72" fill="#F472B6" stroke="#111111" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="120" cy="22" r="6" fill="#FBBF24" stroke="#111111" strokeWidth="2.4" />
        </g>
      )}
      {hat === "bowtie" && (
        <g transform="translate(120, 152)">
          <polygon points="0,0 -20,-10 -20,10" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
          <polygon points="0,0 20,-10 20,10" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="5" fill="#F472B6" />
        </g>
      )}
    </motion.svg>
  );
}

export default function Costume404Page() {
  const [coat, setCoat] = useState<CoatOption>(COATS[0]);
  const [hat, setHat] = useState<HatOption["id"]>("glasses");
  const [mood, setMood] = useState<MoodOption["id"]>("happy");
  const [collar, setCollar] = useState<CollarOption>(COLLARS[1]);
  const [bouncing, setBouncing] = useState(false);
  const [pets, setPets] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  React.useEffect(() => {
    return subscribeSound(setSoundOn);
  }, []);

  const triggerBounce = (sound: "pop" | "paw" | "purr" | "trick" | "click" | "toggle") => {
    setBouncing(true);
    setBurstKey((k) => k + 1);
    playSound(sound, true);
    window.setTimeout(() => setBouncing(false), 520);
  };

  const handlePet = () => {
    setPets((p) => p + 1);
    triggerBounce(mood === "sleepy" ? "purr" : mood === "party" ? "trick" : "paw");
  };

  const handleRandomize = () => {
    setCoat(COATS[Math.floor(Math.random() * COATS.length)]);
    setHat(HATS[Math.floor(Math.random() * HATS.length)].id);
    setMood(MOODS[Math.floor(Math.random() * MOODS.length)].id);
    setCollar(COLLARS[Math.floor(Math.random() * COLLARS.length)]);
    triggerBounce("trick");
  };

  const handleReset = () => {
    setCoat(COATS[0]);
    setHat("glasses");
    setMood("happy");
    setCollar(COLLARS[1]);
    triggerBounce("click");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] px-5 py-8 sm:py-12">
      <div className="max-w-[920px] mx-auto space-y-6">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/"
            onClick={() => playSound("click", true)}
            className="px-4 py-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-tile)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back home</span>
          </Link>

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundOn)}
            className="px-3.5 py-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-tile)] transition-colors"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
            <span>{soundOn ? "SFX On" : "SFX Muted"}</span>
          </button>
        </header>

        {/* Title */}
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <Sparkles className="w-3 h-3" />
            Secret 404 &middot; Boo&apos;s Costume Lab
          </span>
          <h1 className="font-display text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] leading-tight">
            You broke the route. Dress Boo!
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] max-w-[460px] mx-auto">
            Mix outfits, tap Boo to pet &amp; trigger sounds, and test your QA eye on every combo.
          </p>
        </div>

        {/* Main Studio Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Cat Stage */}
          <div className="md:col-span-6 rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-6 flex flex-col items-center justify-center relative overflow-hidden min-h-[320px]">
            <AnimatePresence>
              {burstKey > 0 && (
                <motion.span
                  key={burstKey}
                  initial={{ opacity: 0.9, scale: 0.5, y: 0 }}
                  animate={{ opacity: 0, scale: 1.4, y: -42 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  className="pointer-events-none absolute top-14 text-[12px] font-mono font-semibold text-[var(--text-primary)]"
                >
                  {mood === "sleepy" ? "purr~" : mood === "party" ? "yay!" : "boop!"}
                </motion.span>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handlePet}
              aria-label="Pet Boo Cat"
              className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-3xl p-2"
            >
              <InteractiveBooSvg
                coat={coat}
                hat={hat}
                mood={mood}
                collar={collar}
                bouncing={bouncing}
              />
            </button>

            <div className="mt-3 flex items-center gap-3 text-[11.5px] font-mono text-[var(--text-muted)]">
              <span>Tap Boo to pet</span>
              <span>&middot;</span>
              <span className="text-[var(--text-primary)] font-semibold">{pets} boops</span>
            </div>
          </div>

          {/* Customizer Controls */}
          <div className="md:col-span-6 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Coat */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Coat Color
                </span>
                <div className="flex flex-wrap gap-2">
                  {COATS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCoat(c);
                        triggerBounce("pop");
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-medium transition-colors ${
                        coat.id === c.id
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[var(--border-card)] hover:bg-[var(--bg-tile)]"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: c.body }}
                      />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Accessory */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Accessory
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {HATS.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        setHat(h.id);
                        triggerBounce("toggle");
                      }}
                      className={`px-3 py-1.5 rounded-full border text-[12px] font-medium transition-colors ${
                        hat === h.id
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[var(--border-card)] hover:bg-[var(--bg-tile)]"
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Mood
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {MOODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMood(m.id);
                        triggerBounce(m.id === "sleepy" ? "purr" : m.id === "party" ? "trick" : "click");
                      }}
                      className={`px-3 py-1.5 rounded-full border text-[12px] font-medium transition-colors ${
                        mood === m.id
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[var(--border-card)] hover:bg-[var(--bg-tile)]"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Collar */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Collar
                </span>
                <div className="flex flex-wrap gap-2">
                  {COLLARS.map((cl) => (
                    <button
                      key={cl.id}
                      type="button"
                      onClick={() => {
                        setCollar(cl);
                        triggerBounce("paw");
                      }}
                      className={`px-3 py-1 rounded-full border text-[12px] font-medium transition-colors inline-flex items-center gap-1.5 ${
                        collar.id === cl.id
                          ? "border-[#111111] bg-[var(--bg-tile)] text-[var(--text-primary)]"
                          : "border-[var(--border-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-tile)]"
                      }`}
                    >
                      {cl.id !== "none" && (
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cl.color }} />
                      )}
                      <span>{cl.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Utility Actions */}
            <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-grid)]">
              <button
                type="button"
                onClick={handleRandomize}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#111111] text-white text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Randomize</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="py-2.5 px-4 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[var(--text-primary)] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-black/[0.06] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
