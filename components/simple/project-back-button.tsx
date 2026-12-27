"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { playSound } from "@/lib/sound";

export function ProjectBackButton() {
  const router = useRouter();

  const handleBack = () => {
    playSound("click");
    // Navigate home cleanly and let SimplePortfolio scroll to works & strip the hash
    router.push("/#works", { scroll: false });
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="btn-pill-secondary px-3.5 py-1.5 text-[12.5px] font-medium inline-flex items-center gap-2 cursor-pointer"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>All works</span>
    </button>
  );
}
