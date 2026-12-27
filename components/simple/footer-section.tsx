"use client";

import React from "react";
import Link from "next/link";
import { InteractiveVinesCanvas } from "@/components/simple/interactive-vines-canvas";
import { IsnaAvatar3D } from "@/components/simple/avatar-3d";
import { personalInfo, socialMedia } from "@/lib/data";
import { playSound } from "@/lib/sound";
import { FadeOnScroll } from "@/components/simple/fade-on-scroll";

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
      className="scroll-mt-20 sm:scroll-mt-24 w-full relative pt-0 pb-4 overflow-hidden"
    >
      {/* Full-Width Interactive Climbing Flowers & Vines */}
      <div className="w-full mb-10">
        <InteractiveVinesCanvas />
      </div>

      <div className="max-w-[1260px] mx-auto px-5 sm:px-8 md:px-14">
        <div className="flex flex-col md:flex-row justify-between items-start gap-10 pb-14">
          {/* Left Circular Avatar + Role/Location (aligned side-by-side on mobile) */}
          <div className="flex items-center gap-3.5 md:block md:space-y-4">
            <a
              href="#home"
              aria-label="Isna Home"
              onClick={() => playSound("click")}
              className="inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] overflow-hidden hover:scale-105 transition-transform shadow-sm"
            >
              <IsnaAvatar3D
                mood="welcome"
                size="compact"
                interactive3D={false}
                clickable={false}
                floating={false}
              />
            </a>
            <FadeOnScroll tone="secondary">
              <p className="text-[12.5px] max-w-[260px] leading-relaxed">
                {personalInfo.role} &middot; {personalInfo.location}
              </p>
            </FadeOnScroll>
          </div>

          {/* Right Columns: Menu, Contact, Extras (Clean underlined column links) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 sm:gap-14 text-[14px]">
            <div>
              <h4 className="text-[var(--text-muted)] font-normal mb-4 text-[13.5px]">
                Menu
              </h4>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                <li>
                  <a
                    href="#home"
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Home page
                  </a>
                </li>
                <li>
                  <a
                    href="#works"
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Works
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    About me
                  </a>
                </li>
                <li>
                  <a
                    href="#stack"
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Stack
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[var(--text-muted)] font-normal mb-4 text-[13.5px]">
                Contact
              </h4>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                <li>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-block min-w-[116px] text-left pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    Email
                  </button>
                </li>
                <li>
                  <a
                    href={personalInfo.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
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
                      className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden sm:block col-span-2 sm:col-span-1">
              <h4 className="text-[var(--text-muted)] font-normal mb-4 text-[13.5px]">
                Extras
              </h4>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                <li>
                  <a
                    href={personalInfo.cvUrl}
                    download
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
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
                    className="inline-block min-w-[116px] text-left pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    View as AI agent
                  </button>
                </li>
                <li>
                  <Link
                    href="/404-costume"
                    className="inline-block min-w-[116px] pb-1.5 border-b border-[var(--border-card)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    404 Costume Page
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Credit Line */}
        <FadeOnScroll
          tone="secondary"
          className="flex flex-wrap items-center justify-center gap-3 text-[11.5px] pb-4"
        >
          <span>Built by {personalInfo.name}</span>
          <span className="w-4 h-4 rounded-sm bg-[var(--bg-tile)] border border-[var(--border-card)] inline-flex items-center justify-center font-display font-bold text-[9px] text-[var(--text-primary)]">
            {personalInfo.monogram}
          </span>
          <button
            type="button"
            onClick={() =>
              onToast("Zero tracking cookies used on this portfolio.")
            }
            className="hover:text-[var(--text-primary)]"
          >
            Cookies
          </button>
        </FadeOnScroll>
      </div>

      {/* Giant Faint Bottom Watermark: "isna" edge-to-edge on mobile, "isna amalia" on desktop */}
      <div
        aria-hidden="true"
        data-boo-hide-zone="watermark"
        className="w-full text-center select-none pointer-events-none leading-[0.82] sm:leading-[1.02] pt-2 sm:pt-4 -mb-3 sm:-mb-5 overflow-hidden"
      >
        <span className="font-display font-bold tracking-[-0.06em] sm:tracking-[-0.055em] text-[var(--watermark-color)] text-[47vw] sm:text-[21vw] whitespace-nowrap block transition-colors duration-300">
          <span className="sm:hidden">isna</span>
          <span className="hidden sm:inline">isna amalia</span>
        </span>
      </div>
    </footer>
  );
}
