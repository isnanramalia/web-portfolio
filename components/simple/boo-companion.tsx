"use client";

import React from "react";
import { BooStage } from "@/components/simple/boo-stage";

interface BooCompanionProps {
  modalOpen?: boolean;
  toastActive?: boolean;
}

export function BooCompanion({
  modalOpen = false,
  toastActive = false,
}: BooCompanionProps) {
  return <BooStage modalOpen={modalOpen} toastActive={toastActive} />;
}
