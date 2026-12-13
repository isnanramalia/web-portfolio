import React from "react";

export default function ProjectsLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center px-6">
      <div className="flex flex-col items-center gap-3">
        <div className="w-40 h-[1.5px] bg-black/10 dark:bg-white/15 overflow-hidden">
          <div className="h-full w-1/2 bg-[#111111] dark:bg-white animate-pulse" />
        </div>
        <span className="text-[12px] font-mono text-[var(--text-muted)]">
          Loading projects...
        </span>
      </div>
    </div>
  );
}
