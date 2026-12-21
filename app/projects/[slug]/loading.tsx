import React from "react";

export default function ProjectDetailLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Top animated progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[100] h-[2.5px] bg-black/5 dark:bg-white/10 overflow-hidden">
        <div className="h-full w-2/3 bg-[#111111] dark:bg-white animate-pulse rounded-r-full" />
      </div>

      {/* Header bar skeleton */}
      <header className="sticky top-0 z-50 bg-[var(--bg-page)]/85 backdrop-blur-md border-b border-[var(--border-grid)]">
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-24 rounded-full bg-[var(--bg-tile)] animate-pulse" />
            <span className="text-[12px] font-mono text-[var(--text-muted)] animate-pulse">
              Loading project...
            </span>
          </div>
          <div className="h-8 w-24 rounded-full bg-[var(--bg-tile)] animate-pulse" />
        </div>
      </header>

      <main className="max-w-[1060px] mx-auto arch-frame px-5 sm:px-10 py-14 sm:py-20 space-y-10">
        <div className="max-w-[760px] space-y-4">
          <div className="h-6 w-32 rounded-full bg-[var(--bg-tile)] animate-pulse" />
          <div className="h-11 w-4/5 rounded-2xl bg-[var(--bg-tile)] animate-pulse" />
          <div className="h-5 w-full rounded-xl bg-[var(--bg-tile)] animate-pulse" />
          <div className="h-5 w-2/3 rounded-xl bg-[var(--bg-tile)] animate-pulse" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-t border-b border-[var(--border-grid)]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-16 rounded bg-[var(--bg-tile)] animate-pulse" />
              <div className="h-4 w-28 rounded bg-[var(--bg-tile)] animate-pulse" />
            </div>
          ))}
        </div>

        <div className="h-[320px] sm:h-[420px] w-full rounded-3xl bg-[var(--bg-tile)] border border-[var(--border-card)] animate-pulse" />
      </main>
    </div>
  );
}
