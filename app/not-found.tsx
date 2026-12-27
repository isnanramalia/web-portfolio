"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bug,
  Check,
  Copy,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { playSound } from "@/lib/sound";

export default function NotFound() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<"OPEN" | "TRIAGED">("OPEN");

  const reportText = [
    "BUG-404: Requested route could not be resolved",
    "Severity: Low (Cosmetic / Navigation)",
    "Status: " + status,
    "Expected: HTTP 200 OK with valid portfolio content",
    "Actual: HTTP 404 Not Found",
  ].join("\n");

  const handleCopy = () => {
    navigator.clipboard?.writeText(reportText).catch(() => {});
    setCopied(true);
    playSound("success", true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col items-center justify-center px-5 py-14">
      <div className="max-w-[600px] w-full space-y-6">
        {/* Top Badge + Huge Editorial 404 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-center space-y-3"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <Bug className="w-3.5 h-3.5" />
            BUG-404 &middot; Route Not Found
          </span>

          <h1 className="font-display text-[84px] sm:text-[120px] font-bold tracking-[-0.06em] leading-[0.88] text-[var(--text-primary)] select-none">
            404
          </h1>

          <p className="text-[14.5px] sm:text-[15.5px] text-[var(--text-secondary)] max-w-[420px] mx-auto leading-relaxed">
            Good catch — you just found a broken route. As a QA practitioner,
            I went ahead and logged it for you.
          </p>
        </motion.div>

        {/* QA Defect Ticket Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] p-5 sm:p-6 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.12)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-grid)]">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-mono font-semibold text-[var(--text-primary)]">
                TICKET #404
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                  status === "TRIAGED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {status}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-tile)] hover:bg-black/[0.06] text-[11px] font-mono text-[var(--text-secondary)] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy report</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
            <div className="rounded-2xl bg-[var(--bg-tile)] p-3.5 space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Expected
              </span>
              <p className="text-[var(--text-primary)] font-medium">
                HTTP 200 OK &mdash; valid portfolio page rendered.
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-tile)] p-3.5 space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Actual
              </span>
              <p className="text-[var(--text-primary)] font-medium">
                HTTP 404 &mdash; page moved, mistyped, or never existed.
              </p>
            </div>
          </div>

          <div className="text-[12px] font-mono text-[var(--text-muted)] space-y-1 pt-1">
            <div><span className="text-[var(--text-primary)]">1.</span> User navigated to an unmatched URL path.</div>
            <div><span className="text-[var(--text-primary)]">2.</span> Router returned fallback defect screen.</div>
            <div className="flex items-center justify-between pt-2">
              <span>Severity: <strong className="text-[var(--text-primary)]">Minor</strong></span>
              <button
                type="button"
                onClick={() => {
                  playSound("toggle", true);
                  setStatus((s) => (s === "OPEN" ? "TRIAGED" : "OPEN"));
                }}
                className="underline underline-offset-2 text-[var(--text-primary)] hover:opacity-70"
              >
                {status === "OPEN" ? "Mark as triaged" : "Re-open ticket"}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Clean Action Links */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            onClick={() => playSound("click", true)}
            className="px-5 py-2.5 rounded-full bg-[#111111] text-white text-[13px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/404-costume"
            onClick={() => playSound("pop", true)}
            className="px-5 py-2.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-primary)] text-[13px] font-medium inline-flex items-center gap-2 hover:bg-[var(--bg-tile)] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Visit Boo&apos;s Costume Lab</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
