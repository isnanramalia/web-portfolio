"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import confetti from "canvas-confetti";
import { IsnaAvatar3D, type AvatarCostume } from "@/components/simple/avatar-3d";
import { playSound } from "@/lib/sound";

const COSTUMES: { id: AvatarCostume; label: string }[] = [
  { id: "bowtie", label: "Bowtie" },
  { id: "gradcap", label: "Grad Cap" },
  { id: "glasses", label: "QA Glasses" },
  { id: "beret", label: "Beret" },
];

export default function NotFound() {
  const [costumeIdx, setCostumeIdx] = useState(0);
  const [trickKey, setTrickKey] = useState(0);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-[540px] w-full flex flex-col items-center space-y-6">
        <span className="px-3 py-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11px] font-mono text-[var(--text-muted)]">
          QA Bug #404 &middot; Route not found
        </span>

        <div className="text-[76px] sm:text-[104px] font-display font-bold tracking-tighter leading-none text-[var(--text-primary)] select-none">
          404
        </div>

        <div className="px-4 py-2 rounded-2xl bg-[var(--bg-card)] border border-[#111111] dark:border-white/30 text-[12.5px] font-medium tactile-bubble">
          Oops! You found my secret dress-up room.
        </div>

        <IsnaAvatar3D
          mood="playful"
          costume={COSTUMES[costumeIdx].id}
          size="hero"
          interactive3D={false}
          trickKey={trickKey}
          onClick={() => {
            setTrickKey((k) => k + 1);
            confetti({ particleCount: 36, spread: 60, origin: { y: 0.6 } });
          }}
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              playSound("toggle");
              setCostumeIdx((i) => (i + 1) % COSTUMES.length);
            }}
            className="px-4 py-2 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[12.5px] font-medium hover:opacity-85 transition-opacity"
          >
            Dress me up ({COSTUMES[costumeIdx].label})
          </button>

          <button
            type="button"
            onClick={() => {
              playSound("trick");
              setTrickKey((k) => k + 1);
              confetti({ particleCount: 36, spread: 60, origin: { y: 0.6 } });
            }}
            className="btn-pill-secondary px-4 py-2 text-[12.5px] font-medium"
          >
            Do a trick
          </button>

          <Link
            href="/"
            className="px-5 py-2 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
