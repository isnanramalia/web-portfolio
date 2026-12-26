export type CatMode =
  | "door-entry"
  | "compass"
  | "inspect"
  | "paw-tap-hover"
  | "poke"
  | "nap";

export type BooActionKey =
  | "door_open_entry"
  | "compass_tail_loop"
  | "qa_inspect_pose"
  | "paw_tap_cue"
  | "poke_react"
  | "nap_curl_loop";

export type BooMorphKey =
  | "qa_inspect"
  | "ui_hover"
  | "nap_sleep"
  | "poke_surprised";

export type BooHoverIntent = "qa" | "ui" | null;

export type BooPose =
  | "walk"
  | "greet"
  | "inspect"
  | "paw-tap"
  | "nap";

export type BooFacing = "left" | "right";

export type BooInputSource = "poke" | "hover" | "scroll" | "nap" | "footer";

export type BooClickReaction = "surprise" | "wave" | "twirl" | "purr";

export interface BooScrollMetrics {
  scrollProgress: number;
  /** Normalized 0..1 progress along the full scrollable vertical rail after Hero */
  journeyProgress: number;
  scrollVelocity: number;
  scrollY: number;
  inFooter: boolean;
  /** Normalized horizontal position (-1 left .. +1 right) of active card highlight */
  highlightX: number;
  /** True once scroll passes the hero threshold so corner doorway + BOO appear */
  pastHeroThreshold: boolean;
  /** Live pointer position normalized to viewport (-1..1) */
  pointerX: number;
  pointerY: number;
}

export const BOO_MODEL_PATHS = {
  cat: "/models/boo_cat.glb",
  doorway: "/models/boo_doorway.glb",
} as const;

export const HERO_EXIT_THRESHOLD = 0.42;

export const INSPECT_SECTION_IDS = [
  "bento",
  "works",
  "experiments",
  "about",
  "stack",
] as const;

/**
 * Intentionally calm lane map: BOO stays anchored in the bottom-left corner
 * across almost the entire site, strolling calmly over only for #works.
 */
export const SECTION_LANE_MAP: Record<string, BooFacing> = {
  logos: "left",
  bento: "left",
  works: "right",
  experiments: "left",
  about: "left",
  stack: "left",
  footer: "left",
};

export const POKE_LATCH_MS = 1480;
export const HOVER_DEBOUNCE_MS = 200;
export const NAP_IDLE_MS = 4800;
export const SCROLL_ACTIVE_DECAY_MS = 480;
export const DOOR_ENTRY_DURATION_MS = 3800;

export const BOO_ESCAPE_EVENT = "boo-escape-hatch";

export interface BooEscapeDetail {
  targetId?: string;
}

export const MODE_TO_ACTION: Record<CatMode, BooActionKey> = {
  "door-entry": "door_open_entry",
  compass: "compass_tail_loop",
  inspect: "qa_inspect_pose",
  "paw-tap-hover": "paw_tap_cue",
  poke: "poke_react",
  nap: "nap_curl_loop",
};

/**
 * Priority resolver:
 *   poke_react > hover (qa_inspect_pose / paw_tap_cue) > door_open_entry >
 *   footer rest (nap_curl_loop) > compass_tail_loop > nap_curl_loop.
 */
export function resolveCatMode(input: {
  pokeActive: boolean;
  hoverIntent: BooHoverIntent;
  inDoorEntryWindow: boolean;
  inFooter: boolean;
  scrollActive: boolean;
  isIdleNap: boolean;
}): { mode: CatMode; source: BooInputSource } {
  if (input.pokeActive) {
    return { mode: "poke", source: "poke" };
  }
  if (input.hoverIntent === "qa") {
    return { mode: "inspect", source: "hover" };
  }
  if (input.hoverIntent === "ui") {
    return { mode: "paw-tap-hover", source: "hover" };
  }
  if (input.inDoorEntryWindow) {
    return { mode: "door-entry", source: "scroll" };
  }
  if (input.inFooter) {
    return { mode: "nap", source: "footer" };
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
