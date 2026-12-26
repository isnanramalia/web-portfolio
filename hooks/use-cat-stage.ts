"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import {
  BOO_ESCAPE_EVENT,
  HOVER_DEBOUNCE_MS,
  INSPECT_SECTION_IDS,
  NAP_IDLE_MS,
  POKE_LATCH_MS,
  SCROLL_ACTIVE_DECAY_MS,
  SECTION_LANE_MAP,
  resolveCatMode,
  type BooEscapeDetail,
  type BooFacing,
  type BooInputSource,
  type BooScrollMetrics,
  type CatMode,
} from "@/lib/boo-types";

export interface UseCatStageResult {
  mode: CatMode;
  source: BooInputSource;
  metricsRef: MutableRefObject<BooScrollMetrics>;
  companionVisible: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  pokeTick: number;
  escaped: boolean;
  triggerPoke: () => void;
}

const LANE_ORDER = [
  "boo-door",
  "logos",
  "bento",
  "works",
  "experiments",
  "about",
  "stack",
] as const;

export function useCatStage(): UseCatStageResult {
  const [mode, setMode] = useState<CatMode>("door-entry");
  const [source, setSource] = useState<BooInputSource>("scroll");
  const [companionVisible, setCompanionVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [pokeTick, setPokeTick] = useState(0);
  const [escaped, setEscaped] = useState(false);

  const metricsRef = useRef<BooScrollMetrics>({
    scrollProgress: 0,
    scrollVelocity: 0,
    scrollY: 0,
    inFooter: false,
    doorProgress: 0,
    targetSide: "left",
    pastDoorHandoff: false,
  });

  const lastScrollYRef = useRef(0);
  const lastScrollTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const pokeActiveRef = useRef(false);
  const hoverInspectRef = useRef(false);
  const inDoorEntryWindowRef = useRef(false);
  const scrollActiveRef = useRef(false);
  const isIdleNapRef = useRef(false);
  const companionVisibleRef = useRef(false);

  const lastModeRef = useRef<CatMode>("door-entry");
  const lastSourceRef = useRef<BooInputSource>("scroll");

  const pokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollDecayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const napTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const escapeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncMode = useCallback(() => {
    const resolved = resolveCatMode({
      pokeActive: pokeActiveRef.current,
      hoverInspect: hoverInspectRef.current,
      inDoorEntryWindow: inDoorEntryWindowRef.current,
      scrollActive: scrollActiveRef.current,
      isIdleNap: isIdleNapRef.current,
    });

    if (resolved.mode !== lastModeRef.current) {
      lastModeRef.current = resolved.mode;
      setMode(resolved.mode);
    }
    if (resolved.source !== lastSourceRef.current) {
      lastSourceRef.current = resolved.source;
      setSource(resolved.source);
    }
  }, []);

  const resetNapTimer = useCallback(() => {
    if (napTimerRef.current) clearTimeout(napTimerRef.current);
    if (isIdleNapRef.current) {
      isIdleNapRef.current = false;
    }
    napTimerRef.current = setTimeout(() => {
      if (
        metricsRef.current.pastDoorHandoff &&
        !metricsRef.current.inFooter &&
        !pokeActiveRef.current &&
        !hoverInspectRef.current
      ) {
        isIdleNapRef.current = true;
        scrollActiveRef.current = false;
        syncMode();
      }
    }, NAP_IDLE_MS);
  }, [syncMode]);

  const triggerPoke = useCallback(() => {
    pokeActiveRef.current = true;
    isIdleNapRef.current = false;
    setPokeTick((t) => t + 1);
    syncMode();
    resetNapTimer();

    if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = setTimeout(() => {
      pokeActiveRef.current = false;
      syncMode();
    }, POKE_LATCH_MS);
  }, [resetNapTimer, syncMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMq = window.matchMedia("(max-width: 639px)");

    const updateMotion = () => setReducedMotion(motionMq.matches);
    const updateMobile = () => setIsMobile(mobileMq.matches);

    updateMotion();
    updateMobile();

    motionMq.addEventListener("change", updateMotion);
    mobileMq.addEventListener("change", updateMobile);
    return () => {
      motionMq.removeEventListener("change", updateMotion);
      mobileMq.removeEventListener("change", updateMobile);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const sampleScroll = () => {
      rafRef.current = null;
      const now = performance.now();
      const y = window.scrollY;
      const vh = Math.max(1, window.innerHeight);

      const heroEl = document.getElementById("home");
      const heroHeight = heroEl ? Math.max(1, heroEl.offsetHeight) : vh;
      const progress = Math.max(0, y / heroHeight);

      const prevScrollY = lastScrollYRef.current;
      const dt = Math.max(1, now - (lastScrollTimeRef.current || now));
      const deltaY = y - prevScrollY;
      const rawVelocity = deltaY / dt;
      const smoothedVelocity =
        metricsRef.current.scrollVelocity * 0.65 + rawVelocity * 0.35;

      // Measure Section-2 door transition (#boo-door) directly in rAF
      const doorEl = document.getElementById("boo-door");
      let doorProgress = 0;
      let pastDoorHandoff = false;

      if (doorEl) {
        const doorRect = doorEl.getBoundingClientRect();
        // 0 when section top enters near bottom of viewport, 1 once bottom rises past mid-viewport
        const startTop = vh * 0.92;
        const endTop = vh * 0.14;
        const rawDoor = (startTop - doorRect.top) / Math.max(1, startTop - endTop);
        doorProgress = Math.max(0, Math.min(1, rawDoor));
        // Hand off to floating BooStage once the user scrolls past the door stage
        pastDoorHandoff = doorRect.bottom <= vh * 0.66;
      } else {
        pastDoorHandoff = progress >= 0.85;
      }

      const footerEl = document.getElementById("footer");
      const inFooter = footerEl
        ? footerEl.getBoundingClientRect().top <= vh * 0.9
        : false;

      // Resolve preferred left/right lane from active section (zero React re-render)
      let activeLane: BooFacing = "left";
      for (const id of LANE_ORDER) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= vh * 0.56) {
          activeLane = SECTION_LANE_MAP[id] || "left";
        }
      }

      metricsRef.current.scrollProgress = progress;
      metricsRef.current.scrollVelocity = smoothedVelocity;
      metricsRef.current.scrollY = y;
      metricsRef.current.inFooter = inFooter;
      metricsRef.current.doorProgress = doorProgress;
      metricsRef.current.targetSide = hoverInspectRef.current ? "left" : activeLane;
      metricsRef.current.pastDoorHandoff = pastDoorHandoff;

      lastScrollYRef.current = y;
      lastScrollTimeRef.current = now;

      // Short greet window right after hand-off before transitioning to compass patrol
      const inGreetAfterHandoff =
        pastDoorHandoff &&
        Boolean(
          doorEl &&
            doorEl.getBoundingClientRect().bottom > vh * 0.32,
        );
      inDoorEntryWindowRef.current = inGreetAfterHandoff;

      const nextVisible = pastDoorHandoff && !inFooter;
      const becameVisible = nextVisible && !companionVisibleRef.current;
      if (nextVisible !== companionVisibleRef.current) {
        companionVisibleRef.current = nextVisible;
        setCompanionVisible(nextVisible);
      }

      if (Math.abs(deltaY) > 0.5 || becameVisible) {
        scrollActiveRef.current = true;
        isIdleNapRef.current = false;
        if (scrollDecayTimerRef.current) clearTimeout(scrollDecayTimerRef.current);
        scrollDecayTimerRef.current = setTimeout(() => {
          metricsRef.current.scrollVelocity = 0;
          scrollActiveRef.current = false;
          syncMode();
        }, SCROLL_ACTIVE_DECAY_MS);
        resetNapTimer();
      }

      syncMode();
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(sampleScroll);
    };

    lastScrollYRef.current = window.scrollY;
    lastTimeReset(lastScrollTimeRef);
    sampleScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [resetNapTimer, syncMode]);

  useEffect(() => {
    if (typeof window === "undefined" || isMobile) {
      hoverInspectRef.current = false;
      syncMode();
      return;
    }

    const scheduleInspect = (active: boolean) => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = setTimeout(() => {
        if (hoverInspectRef.current !== active) {
          hoverInspectRef.current = active;
          if (active) {
            isIdleNapRef.current = false;
            metricsRef.current.targetSide = "left";
            resetNapTimer();
          }
          syncMode();
        }
      }, HOVER_DEBOUNCE_MS);
    };

    const elements = INSPECT_SECTION_IDS.map((id) =>
      document.getElementById(id),
    ).filter((el): el is HTMLElement => Boolean(el));

    const cleanups: Array<() => void> = [];
    elements.forEach((el) => {
      const onEnter = () => scheduleInspect(true);
      const onLeave = () => scheduleInspect(false);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("focusin", onEnter);
      el.addEventListener("focusout", onLeave);
      cleanups.push(() => {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("focusin", onEnter);
        el.removeEventListener("focusout", onLeave);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, [isMobile, resetNapTimer, syncMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onEscape = (event: Event) => {
      const custom = event as CustomEvent<BooEscapeDetail>;
      const targetId = custom.detail?.targetId;

      pokeActiveRef.current = false;
      hoverInspectRef.current = false;
      isIdleNapRef.current = false;
      inDoorEntryWindowRef.current = false;
      scrollActiveRef.current = true;

      if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);

      if (targetId === "home" || targetId === "boo-door") {
        companionVisibleRef.current = false;
        metricsRef.current.pastDoorHandoff = false;
        setCompanionVisible(false);
      } else if (targetId && SECTION_LANE_MAP[targetId]) {
        metricsRef.current.targetSide = SECTION_LANE_MAP[targetId];
      }

      setEscaped(true);
      syncMode();
      resetNapTimer();

      if (escapeTimerRef.current) clearTimeout(escapeTimerRef.current);
      escapeTimerRef.current = setTimeout(() => {
        setEscaped(false);
      }, 650);
    };

    window.addEventListener(BOO_ESCAPE_EVENT, onEscape);
    return () => window.removeEventListener(BOO_ESCAPE_EVENT, onEscape);
  }, [resetNapTimer, syncMode]);

  useEffect(() => {
    return () => {
      if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (scrollDecayTimerRef.current) clearTimeout(scrollDecayTimerRef.current);
      if (napTimerRef.current) clearTimeout(napTimerRef.current);
      if (escapeTimerRef.current) clearTimeout(escapeTimerRef.current);
    };
  }, []);

  return {
    mode,
    source,
    metricsRef,
    companionVisible,
    reducedMotion,
    isMobile,
    pokeTick,
    escaped,
    triggerPoke,
  };
}

function lastTimeReset(ref: MutableRefObject<number>) {
  ref.current = performance.now();
}
