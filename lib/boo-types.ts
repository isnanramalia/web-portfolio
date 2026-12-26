export type CatMode =
  | "door-entry"
  | "compass"
  | "inspect"
  | "paw-tap"
  | "nap";

export type BooPose =
  | "walk"
  | "greet"
  | "inspect"
  | "paw-tap"
  | "nap";

export type BooFacing = "left" | "right";

export type BooInputSource = "poke" | "hover" | "scroll" | "nap";

export interface BooScrollMetrics {
  scrollProgress: number;
  scrollVelocity: number;
  scrollY: number;
  inFooter: boolean;
  /** Progress (0..1) through the Section-2 door transition (#boo-door) */
  doorProgress: number;
  /** Preferred viewport lane derived from the active section */
  targetSide: BooFacing;
  /** True once scroll passes the door hand-off point */
  pastDoorHandoff: boolean;
}

export const HERO_DOOR_START = 0.08;
export const HERO_DOOR_ENTRY_START = 0.16;
export const HERO_HANDOFF_THRESHOLD = 0.30;
export const HERO_DOOR_ENTRY_END = 0.48;

export const INSPECT_SECTION_IDS = ["bento", "works", "experiments"] as const;

export const SECTION_LANE_MAP: Record<string, BooFacing> = {
  "boo-door": "left",
  logos: "left",
  bento: "left",
  works: "right",
  experiments: "left",
  about: "right",
  stack: "left",
};

export const POKE_LATCH_MS = 900;
export const HOVER_DEBOUNCE_MS = 220;
export const NAP_IDLE_MS = 15000;
export const SCROLL_ACTIVE_DECAY_MS = 450;

export const BOO_ESCAPE_EVENT = "boo-escape-hatch";

export interface BooEscapeDetail {
  targetId?: string;
}

export function resolveCatMode(input: {
  pokeActive: boolean;
  hoverInspect: boolean;
  inDoorEntryWindow: boolean;
  scrollActive: boolean;
  isIdleNap: boolean;
}): { mode: CatMode; source: BooInputSource } {
  if (input.pokeActive) {
    return { mode: "paw-tap", source: "poke" };
  }
  if (input.hoverInspect) {
    return { mode: "inspect", source: "hover" };
  }
  if (input.inDoorEntryWindow) {
    return { mode: "door-entry", source: "scroll" };
  }
  if (input.scrollActive) {
    return { mode: "compass", source: "scroll" };
  }
  if (input.isIdleNap) {
    return { mode: "nap", source: "nap" };
  }
  return { mode: "compass", source: "scroll" };
}

export function triggerBooEscapeHatch(targetId?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<BooEscapeDetail>(BOO_ESCAPE_EVENT, {
      detail: { targetId },
    }),
  );
}
