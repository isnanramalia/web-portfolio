"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import confetti from "canvas-confetti";
import { playSound } from "@/lib/sound";

export type AvatarMood =
  | "welcome"
  | "inspector"
  | "compact"
  | "builder"
  | "curious"
  | "graduate"
  | "architect"
  | "playful"
  | "bowtie"
  | "celebrate";

export type AvatarCostume =
  | "auto"
  | "none"
  | "glasses"
  | "gradcap"
  | "beret"
  | "bowtie";

interface IsnaAvatar3DProps {
  mood?: AvatarMood;
  costume?: AvatarCostume;
  size?: "hero" | "companion" | "compact";
  interactive3D?: boolean;
  clickable?: boolean;
  floating?: boolean;
  trickKey?: number;
  onClick?: () => void;
  className?: string;
}

const COSTUME_BY_MOOD: Record<AvatarMood, Exclude<AvatarCostume, "auto">> = {
  welcome: "none",
  inspector: "glasses",
  compact: "none",
  builder: "beret",
  curious: "none",
  graduate: "gradcap",
  architect: "glasses",
  playful: "none",
  bowtie: "bowtie",
  celebrate: "beret",
};

export function IsnaAvatar3D({
  mood = "welcome",
  costume = "auto",
  size = "hero",
  interactive3D = true,
  clickable = true,
  floating = true,
  trickKey = 0,
  onClick,
  className = "",
}: IsnaAvatar3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<SVGEllipseElement>(null);
  const rightPupilRef = useRef<SVGEllipseElement>(null);
  const leftCatchRef = useRef<SVGCircleElement>(null);
  const rightCatchRef = useRef<SVGCircleElement>(null);

  const [isBlinking, setIsBlinking] = useState(false);
  const [isWinking, setIsWinking] = useState(false);
  const [isTricking, setIsTricking] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 22, mass: 0.6 };
  const rotateY = useSpring(
    useTransform(pointerX, [-1, 1], [-16, 16]),
    springConfig,
  );
  const rotateX = useSpring(
    useTransform(pointerY, [-1, 1], [12, -12]),
    springConfig,
  );
  const faceShiftX = useSpring(
    useTransform(pointerX, [-1, 1], [-4, 4]),
    springConfig,
  );
  const faceShiftY = useSpring(
    useTransform(pointerY, [-1, 1], [-3, 3]),
    springConfig,
  );

  const activeCostume: Exclude<AvatarCostume, "auto"> =
    costume === "auto" ? COSTUME_BY_MOOD[mood] : costume;

  // Natural blinking loop
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const delay = 2800 + Math.random() * 2600;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Trigger 3D spin trick when trickKey increments
  useEffect(() => {
    if (trickKey <= 0) return;
    setIsTricking(true);
    const t = setTimeout(() => setIsTricking(false), 950);
    return () => clearTimeout(t);
  }, [trickKey]);

  // Cursor tracking for both 3D tilt and SVG eyes
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.42;

      const normX = Math.max(-1, Math.min(1, (e.clientX - centerX) / 420));
      const normY = Math.max(-1, Math.min(1, (e.clientY - centerY) / 340));

      if (interactive3D) {
        pointerX.set(normX);
        pointerY.set(normY);
      }

      const lx = 154 + normX * 3.8;
      const ly = 131.5 + normY * 2.8;
      const rx = 206 + normX * 3.8;
      const ry = 131.5 + normY * 2.8;

      if (leftPupilRef.current && leftCatchRef.current) {
        leftPupilRef.current.setAttribute("cx", lx.toFixed(1));
        leftPupilRef.current.setAttribute("cy", ly.toFixed(1));
        leftCatchRef.current.setAttribute("cx", (lx - 2.2).toFixed(1));
        leftCatchRef.current.setAttribute("cy", (ly - 2.7).toFixed(1));
      }
      if (rightPupilRef.current && rightCatchRef.current) {
        rightPupilRef.current.setAttribute("cx", rx.toFixed(1));
        rightPupilRef.current.setAttribute("cy", ry.toFixed(1));
        rightCatchRef.current.setAttribute("cx", (rx - 2.2).toFixed(1));
        rightCatchRef.current.setAttribute("cy", (ry - 2.7).toFixed(1));
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [interactive3D, pointerX, pointerY]);

  const handleTap = useCallback(() => {
    playSound("pop");
    setIsWinking(true);
    setTimeout(() => setIsWinking(false), 550);
    onClick?.();
  }, [onClick]);

  const widthClass =
    size === "hero"
      ? "w-[270px] sm:w-[370px] lg:w-[440px] xl:w-[500px]"
      : size === "companion"
        ? "w-[106px] sm:w-[158px] md:w-[178px]"
        : "w-[58px] h-[58px]";

  const isHappy =
    mood === "welcome" ||
    mood === "playful" ||
    mood === "celebrate" ||
    isWinking;
  const isCurious = mood === "curious";

  return (
    <div
      ref={containerRef}
      onClick={clickable ? handleTap : undefined}
      onMouseLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
      className={`perspective-container relative select-none ${
        clickable ? "cursor-pointer" : "cursor-default"
      } ${widthClass} ${className}`}
    >
      <motion.div
        style={{
          rotateX: interactive3D ? rotateX : 0,
          rotateY: interactive3D ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        animate={
          isTricking
            ? {
                y: [0, -22, 0, -10, 0],
                rotate: [0, -8, 8, -3, 0],
                scale: [1, 1.06, 0.96, 1.03, 1],
              }
            : floating
              ? {
                  y: [0, -4, 0],
                  rotate: 0,
                  scale: 1,
                }
              : {
                  y: 0,
                  rotate: 0,
                  scale: 1,
                }
        }
        transition={
          isTricking
            ? { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
            : floating
              ? {
                  y: {
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                  rotate: { duration: 0.4 },
                  scale: { duration: 0.4 },
                }
              : { duration: 0 }
        }
        whileTap={clickable ? { scale: 0.96 } : undefined}
        className="relative w-full"
      >
        <svg
          viewBox="0 0 360 335"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto drop-shadow-[0_12px_24px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <clipPath id={`torso-clip-${size}`}>
              <path d="M44 322C48 258 88 232 138 226H222C272 232 312 258 316 322H44Z" />
            </clipPath>
            <clipPath id={`face-clip-${size}`}>
              <path d="M123 130C123 88 148 71 180 71C212 71 237 88 237 130C237 168 214 195 180 197C146 195 123 168 123 130Z" />
            </clipPath>
          </defs>

          {/* 1. TORSO & STRIPED TOP */}
          <g clipPath={`url(#torso-clip-${size})`}>
            <rect x="40" y="222" width="280" height="104" fill="#F5F5F7" />
            <g stroke="#B4B4BA" strokeWidth="4.5" strokeLinecap="round">
              <path d="M72 241H288" />
              <path d="M58 258H302" />
              <path d="M50 275H310" />
              <path d="M45 292H315" />
              <path d="M42 309H318" />
              <path d="M40 325H320" />
            </g>
            <path
              d="M98 246C92 268 90 296 91 322"
              stroke="#D4D4D8"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M262 246C268 268 270 296 269 322"
              stroke="#D4D4D8"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>

          <path
            d="M44 322C48 258 88 232 138 226H222C272 232 312 258 316 322"
            stroke="#111111"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M84 254C94 276 97 300 98 322"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M276 254C266 276 263 300 262 322"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* 2. COMPACT CHARCOAL HIJAB & DRAPE */}
          <path
            d="M118 188C106 167 103 136 107 106C113 62 143 38 180 38C217 38 247 62 253 106C257 136 254 167 242 188C249 197 250 207 246 216C264 222 274 233 272 245C245 260 208 270 166 270C124 270 94 256 85 241C91 233 98 228 106 225C103 215 108 205 117 199C115 194 116 191 118 188Z"
            fill="#454545"
            stroke="#111111"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d="M153 78C162 66 198 66 207 78C198 73 162 73 153 78Z"
            fill="#1C1C1E"
            stroke="#111111"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M139 70C125 89 119 118 121 150"
            stroke="#1F1F22"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M221 70C235 89 241 118 239 150"
            stroke="#1F1F22"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M117 187C135 204 162 211 193 207C217 204 234 196 243 187"
            stroke="#111111"
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <path
            d="M114 203C137 220 174 226 216 220C229 218 239 215 247 212"
            stroke="#111111"
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <path
            d="M106 225C133 241 178 247 228 236C245 232 258 227 266 223"
            stroke="#111111"
            strokeWidth="3.3"
            strokeLinecap="round"
          />

          {/* Bowtie Costume (sebg.ch Case Study Tribute!) */}
          {activeCostume === "bowtie" && (
            <g>
              <path
                d="M180 236L153 223V249L180 236Z"
                fill="#111111"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M180 236L207 223V249L180 236Z"
                fill="#111111"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle
                cx="180"
                cy="236"
                r="6"
                fill="#F5F5F7"
                stroke="#111111"
                strokeWidth="2.4"
              />
            </g>
          )}

          {/* 3. FACE CONTOUR + PARALLAX FEATURES */}
          <motion.g style={{ x: faceShiftX, y: faceShiftY }}>
            <path
              d="M124 130C124 88 148 72 180 72C212 72 236 88 236 130C236 168 214 195 180 197C146 195 124 168 124 130Z"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />

            {/* Eyebrows (reactive to curious mood) */}
            <path
              d={
                isCurious
                  ? "M140 110C147 104 157 105 164 111"
                  : "M140 114C147 109.5 157 109.5 164 113.5"
              }
              stroke="#111111"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d={
                isCurious
                  ? "M196 115C203 112 213 112 220 115"
                  : "M196 113.5C203 109.5 213 109.5 220 114"
              }
              stroke="#111111"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Left Eye */}
            {isBlinking ? (
              <path
                d="M141 131C148 135 158 135 165 131"
                stroke="#111111"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : (
              <>
                <path
                  d="M141 128C147 121.5 159 121.5 165 128"
                  stroke="#111111"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M141 127.5L137.5 124.5"
                  stroke="#111111"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M144 125L141.5 121.5"
                  stroke="#111111"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <g clipPath={`url(#face-clip-${size})`}>
                  <ellipse
                    ref={leftPupilRef}
                    cx="154"
                    cy="131.5"
                    rx="6.5"
                    ry="7.6"
                    fill="#111111"
                  />
                  <circle
                    ref={leftCatchRef}
                    cx="151.8"
                    cy="128.8"
                    r="2.1"
                    fill="#FFFFFF"
                  />
                </g>
              </>
            )}

            {/* Right Eye (winks on tap!) */}
            {isBlinking || isWinking ? (
              <path
                d="M195 131C202 125 212 125 219 131"
                stroke="#111111"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : (
              <>
                <path
                  d="M195 128C201 121.5 213 121.5 219 128"
                  stroke="#111111"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M219 127.5L222.5 124.5"
                  stroke="#111111"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M216 125L218.5 121.5"
                  stroke="#111111"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <g clipPath={`url(#face-clip-${size})`}>
                  <ellipse
                    ref={rightPupilRef}
                    cx="206"
                    cy="131.5"
                    rx="6.5"
                    ry="7.6"
                    fill="#111111"
                  />
                  <circle
                    ref={rightCatchRef}
                    cx="203.8"
                    cy="128.8"
                    r="2.1"
                    fill="#FFFFFF"
                  />
                </g>
              </>
            )}

            {/* Subtle Blush when happy/celebrating */}
            {isHappy && (
              <g opacity="0.26">
                <ellipse cx="141" cy="150" rx="8" ry="4" fill="#FB7185" />
                <ellipse cx="219" cy="150" rx="8" ry="4" fill="#FB7185" />
              </g>
            )}

            {/* Minimalist Nose */}
            <path
              d="M178.5 144.5C174.5 148.5 174 153.5 178.5 155C181.2 155.8 183.8 155 185.5 154"
              stroke="#111111"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Expressive Mouth */}
            {isCurious ? (
              <ellipse
                cx="180"
                cy="168"
                rx="5"
                ry="4"
                stroke="#111111"
                strokeWidth="3"
                fill="none"
              />
            ) : isHappy ? (
              <path
                d="M159 166C168 176 192 176 201 166"
                stroke="#111111"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M163 168C171 173 189 173 197 168"
                stroke="#111111"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}

            {/* Glasses Costume (QA Inspector / Architect) */}
            {activeCostume === "glasses" && (
              <g>
                <rect
                  x="133"
                  y="119"
                  width="38"
                  height="25"
                  rx="7"
                  fill="rgba(96, 165, 250, 0.08)"
                  stroke="#111111"
                  strokeWidth="2.8"
                />
                <rect
                  x="189"
                  y="119"
                  width="38"
                  height="25"
                  rx="7"
                  fill="rgba(96, 165, 250, 0.08)"
                  stroke="#111111"
                  strokeWidth="2.8"
                />
                <path
                  d="M171 130C176 127 184 127 189 130"
                  stroke="#111111"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>
            )}
          </motion.g>

          {/* 4. HEADWEAR COSTUMES (Grad Cap / Beret) */}
          {activeCostume === "gradcap" && (
            <g>
              <polygon
                points="180,10 250,32 180,52 110,32"
                fill="#18181B"
                stroke="#111111"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M138 40V56C152 64 208 64 222 56V40"
                fill="#27272A"
                stroke="#111111"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M236 36V66"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="236" cy="69" r="4" fill="#F59E0B" />
            </g>
          )}

          {activeCostume === "beret" && (
            <g>
              <path
                d="M114 66C110 34 150 18 192 22C232 26 254 44 244 68C222 56 144 54 114 66Z"
                fill="#18181B"
                stroke="#111111"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M182 22L185 11"
                stroke="#111111"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>
      </motion.div>
    </div>
  );
}

/* -------------------- SCROLL-REACTIVE COMPANION CONTROLLER -------------------- */

export interface CompanionState {
  mood: AvatarMood;
  speech: string;
  compact: boolean;
}

const SECTION_STATES: Record<string, CompanionState> = {
  home: {
    mood: "welcome",
    speech: "Hi! I'm Isna — scroll down and I'll show you around.",
    compact: false,
  },
  logos: {
    mood: "inspector",
    speech: "Shipped with teams at SRLand, UDINUS, Leolit & Bengkel Koding.",
    compact: false,
  },
  bento: {
    mood: "inspector",
    speech: "I build interfaces, then test where they break.",
    compact: false,
  },
  works: {
    mood: "compact",
    speech: "13 projects across Web, Mobile & QA.",
    compact: true,
  },
  experiments: {
    mood: "builder",
    speech: "Spot the 3 UI bugs or align the Flexbox target!",
    compact: false,
  },
  "ask-ai": {
    mood: "curious",
    speech: "Ask anything about my QA & dev journey.",
    compact: false,
  },
  about: {
    mood: "graduate",
    speech: "UDINUS CS (3.83 GPA) · Fullstack & QA Practitioner.",
    compact: false,
  },
  stack: {
    mood: "architect",
    speech: "Hover the nodes to trace how my stack connects.",
    compact: false,
  },
  footer: {
    mood: "playful",
    speech: "Psst. You can grab & drag me!",
    compact: false,
  },
};

export function triggerAvatarTrick() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("isna-avatar-trick"));
  }
}

export function cycleAvatarCostume() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("isna-avatar-costume"));
  }
}

const COSTUME_CYCLE: AvatarCostume[] = [
  "auto",
  "glasses",
  "gradcap",
  "beret",
  "bowtie",
];

export function ScrollCompanionAvatar({
  forceVisible = false,
  overrideMood,
  overrideSpeech,
}: {
  forceVisible?: boolean;
  overrideMood?: AvatarMood;
  overrideSpeech?: string;
}) {
  const [visible, setVisible] = useState(forceVisible);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [costumeIdx, setCostumeIdx] = useState(0);
  const [trickKey, setTrickKey] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dismissedBubble, setDismissedBubble] = useState(false);
  const [showActions, setShowActions] = useState(false);

  // Track scroll section
  useEffect(() => {
    if (forceVisible) {
      setVisible(true);
      return;
    }

    const sectionOrder = [
      "home",
      "logos",
      "bento",
      "works",
      "experiments",
      "ask-ai",
      "about",
      "stack",
      "footer",
    ];

    const onScroll = () => {
      const y = window.scrollY;
      const footerEl = document.getElementById("footer");
      const inFooter = footerEl
        ? footerEl.getBoundingClientRect().top <= window.innerHeight * 0.86
        : false;
      setVisible(y > 380 && !inFooter);

      let current = "home";
      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.55) {
            current = id;
          }
        }
      }
      setActiveSection((prev) => {
        if (prev !== current) setDismissedBubble(false);
        return current;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [forceVisible]);

  // Listen for trick & dress-up events
  useEffect(() => {
    const onTrick = () => {
      setTrickKey((k) => k + 1);
      playSound("trick");
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { x: 0.14, y: 0.85 },
      });
    };
    const onCostume = () => {
      setCostumeIdx((i) => (i + 1) % COSTUME_CYCLE.length);
      playSound("toggle");
    };
    window.addEventListener("isna-avatar-trick", onTrick);
    window.addEventListener("isna-avatar-costume", onCostume);
    return () => {
      window.removeEventListener("isna-avatar-trick", onTrick);
      window.removeEventListener("isna-avatar-costume", onCostume);
    };
  }, []);

  const sectionState = SECTION_STATES[activeSection] || SECTION_STATES.home;
  const mood = overrideMood ?? (isDragging ? "celebrate" : sectionState.mood);
  const speech =
    overrideSpeech ??
    (isDragging ? "Wheee! Release to snap back." : sectionState.speech);
  const isCompact = !overrideMood && sectionState.compact;

  const gestureByMood: Record<
    AvatarMood,
    { rotate: number; y: number; scale: number }
  > = {
    welcome: { rotate: 0, y: 0, scale: 1 },
    inspector: { rotate: 3, y: 0, scale: 1 },
    compact: { rotate: -4, y: 8, scale: 0.72 },
    builder: { rotate: 5, y: -4, scale: 0.98 },
    curious: { rotate: -6, y: -2, scale: 1 },
    graduate: { rotate: 0, y: -6, scale: 1.04 },
    architect: { rotate: 3.5, y: 0, scale: 0.98 },
    playful: { rotate: -3, y: -4, scale: 1.04 },
    bowtie: { rotate: 2, y: 0, scale: 0.96 },
    celebrate: { rotate: -5, y: -8, scale: 1.06 },
  };

  const activeGesture = gestureByMood[mood] || gestureByMood.welcome;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 36, scale: 0.85 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-1 left-2 sm:bottom-2 sm:left-5 z-40 flex flex-col items-start gap-2 pointer-events-none"
        >
          {/* Click-triggered Action Pills & Speech Bubble ABOVE Companion Avatar */}
          <div className="flex flex-col items-start gap-1.5 ml-1">
            <AnimatePresence>
              {showActions && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.94 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-auto flex items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => triggerAvatarTrick()}
                    className="btn-pill-secondary px-3 py-1 text-[11.5px] font-medium bg-[var(--bg-card)]/95 backdrop-blur-md"
                  >
                    Do a trick
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleAvatarCostume()}
                    className="btn-pill-secondary px-3 py-1 text-[11.5px] font-medium bg-[var(--bg-card)]/95 backdrop-blur-md"
                  >
                    Dress me up
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {!dismissedBubble && (
              <motion.div
                key={speech}
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto max-w-[205px] sm:max-w-[235px] rounded-2xl bg-[var(--bg-card)]/95 backdrop-blur-md border border-[#111111] dark:border-white/30 px-3.5 py-2 text-[11.5px] leading-snug text-[var(--text-primary)] tactile-bubble"
              >
                <div className="flex items-start justify-between gap-2">
                  <span>{speech}</span>
                  <button
                    type="button"
                    aria-label="Hide bubble"
                    onClick={() => setDismissedBubble(true)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs leading-none shrink-0"
                  >
                    &times;
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Frameless, Enlarged Draggable Companion with Smooth Section Gestures */}
          <motion.div
            drag
            dragSnapToOrigin
            dragElastic={0.42}
            dragTransition={{ bounceStiffness: 280, bounceDamping: 20 }}
            onDragStart={() => {
              setIsDragging(true);
              playSound("pop");
            }}
            onDragEnd={() => setIsDragging(false)}
            whileDrag={{ scale: 1.06, rotate: -6 }}
            animate={activeGesture}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "bottom left" }}
            className="pointer-events-auto cursor-grab active:cursor-grabbing touch-none drop-shadow-[0_10px_22px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
          >
            <IsnaAvatar3D
              mood={mood}
              costume={COSTUME_CYCLE[costumeIdx]}
              size="companion"
              interactive3D={false}
              trickKey={trickKey}
              onClick={() => {
                setShowActions((s) => !s);
                setDismissedBubble(false);
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
