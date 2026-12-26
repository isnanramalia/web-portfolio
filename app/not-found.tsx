"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-[540px] w-full flex flex-col items-center space-y-6">
        <span className="px-3 py-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11px] font-mono text-[var(--text-muted)]">
          QA Bug #404 &middot; Route not found
        </span>

        <div className="text-[76px] sm:text-[104px] font-display font-bold tracking-tighter leading-none text-[var(--text-primary)] select-none">
          404
        </div>

        <div className="pt-2">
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
