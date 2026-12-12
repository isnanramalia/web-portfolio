"use client";

import React from "react";
import Link from "next/link";
import { HandsMatrixCanvas } from "@/components/simple/hands-matrix-canvas";
import {
  triggerAvatarTrick,
  cycleAvatarCostume,
} from "@/components/simple/avatar-3d";
import { personalInfo, socialMedia } from "@/lib/data";
import { playSound } from "@/lib/sound";

interface FooterSectionProps {
  onToast: (msg: string) => void;
  onOpenAiAgentModal: () => void;
}

export function SimpleFooterSection({
  onToast,
  onOpenAiAgentModal,
}: FooterSectionProps) {
  const copyEmail = () => {
    playSound("pop");
    navigator.clipboard?.writeText(personalInfo.email).catch(() => {});
    onToast(`Copied ${personalInfo.email} to clipboard`);
  };

  return (
    <footer
      id="footer"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider relative pt-10 pb-4 overflow-hidden"
    >
      {/* Halftone Dot-Matrix Reaching Hands */}
      <div className="w-full overflow-hidden mb-10">
        <HandsMatrixCanvas />
      </div>

      <div className="px-5 sm:px-8 md:px-14">
        <div className="flex flex-col md:flex-row justify-between items-start gap-10 pb-14">
          {/* Left Circular "I" Monogram + Playful Companion Controls (sebg.ch) */}
          <div className="space-y-4">
            <a
              href="#home"
              aria-label="Isna Home"
              onClick={() => playSound("click")}
              className="w-11 h-11 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] flex items-center justify-center font-display font-bold text-lg tracking-tighter hover:scale-105 transition-transform shadow-xs"
            >
              {personalInfo.monogram}
            </a>
            <p className="text-[12.5px] text-[var(--text-muted)] max-w-[260px] leading-relaxed">
              {personalInfo.role} &middot; {personalInfo.location}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  triggerAvatarTrick();
                  onToast("Mini Isna did a 360° spin!");
                }}
                className="px-3 py-1.5 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11.5px] font-medium text-[var(--text-primary)] hover:opacity-80 transition-opacity"
              >
                Do a trick
              </button>
              <button
                type="button"
                onClick={() => {
                  cycleAvatarCostume();
                  onToast("Switched Mini Isna's accessory!");
                }}
                className="px-3 py-1.5 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11.5px] font-medium text-[var(--text-primary)] hover:opacity-80 transition-opacity"
              >
                Dress me up
              </button>
            </div>
          </div>

          {/* Right Columns: Menu, Contact, Extras */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 sm:gap-14 text-[13px]">
            <div>
              <h4 className="text-[var(--text-muted)] font-normal mb-3">
                Menu
              </h4>
              <ul className="space-y-2 text-[var(--text-primary)]">
                <li>
                  <a href="#home" className="hover:underline underline-offset-4">
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="#works"
                    className="hover:underline underline-offset-4"
                  >
                    Works
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    className="hover:underline underline-offset-4"
                  >
                    About &amp; Journey
                  </a>
                </li>
                <li>
                  <a
                    href="#stack"
                    className="hover:underline underline-offset-4"
                  >
                    Stack
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[var(--text-muted)] font-normal mb-3">
                Contact
              </h4>
              <ul className="space-y-2 text-[var(--text-primary)]">
                <li>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="hover:underline underline-offset-4"
                  >
                    Copy Email
                  </button>
                </li>
                <li>
                  <a
                    href={personalInfo.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline underline-offset-4"
                  >
                    WhatsApp
                  </a>
                </li>
                {socialMedia.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline underline-offset-4"
                    >
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-[var(--text-muted)] font-normal mb-3">
                Extras
              </h4>
              <ul className="space-y-2 text-[var(--text-primary)]">
                <li>
                  <a
                    href={personalInfo.cvUrl}
                    download
                    className="hover:underline underline-offset-4"
                  >
                    Download CV
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("pop");
                      onOpenAiAgentModal();
                    }}
                    className="hover:underline underline-offset-4"
                  >
                    View as AI agent
                  </button>
                </li>
                <li>
                  <Link
                    href="/404-costume"
                    className="hover:underline underline-offset-4"
                  >
                    404 Costume Page
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Credit Line */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11.5px] text-[var(--text-muted)] pb-4">
          <span>Designed and built by {personalInfo.name}</span>
          <span className="w-4 h-4 rounded-sm bg-[var(--bg-tile)] border border-[var(--border-card)] inline-flex items-center justify-center font-display font-bold text-[9px] text-[var(--text-primary)]">
            {personalInfo.monogram}
          </span>
          <button
            type="button"
            onClick={() => onToast("Zero tracking cookies used on this portfolio.")}
            className="hover:text-[var(--text-primary)]"
          >
            Cookies
          </button>
        </div>
      </div>

      {/* Giant Faint Bottom Watermark: "isna" */}
      <div
        aria-hidden="true"
        className="w-full text-center select-none pointer-events-none leading-[0.76] -mb-3 sm:-mb-7"
      >
        <span className="font-display font-bold tracking-[-0.04em] text-[var(--watermark-color)] text-[26vw] block transition-colors duration-300">
          isna
        </span>
      </div>
    </footer>
  );
}
