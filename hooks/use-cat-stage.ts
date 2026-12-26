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
  DOOR_ENTRY_DURATION_MS,
  HERO_EXIT_THRESHOLD,
  HOVER_DEBOUNCE_MS,
  INSPECT_SECTION_IDS,
  NAP_IDLE_MS,
  POKE_LATCH_MS,
  SCROLL_ACTIVE_DECAY_MS,
  resolveCatMode,
  type BooEscapeDetail,
  type BooHoverIntent,
  type BooInputSource,
  type BooScrollMetrics,
  type CatMode,
} from "@/lib/boo-types";

export interface UseCatStageResult {
  mode: CatMode;
  source: BooInputSource;
  metricsRef: MutableRefObject<BooScrollMetrics>;
  companionVisible: boolean;
  doorVisible: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  pokeTick: number;
  escaped: boolean;
  triggerPoke: () => void;
}

const QA_KEYWORD_RE =
  /\b(qa|bug|bugs|defect|defects|test|testing|stlc|uat|grahcis|saucedemo|receipt|severity|exploratory|audit|case\s*study|findings|edge\s*cases|matrix|spot\s*3)\b/i;

const UI_KEYWORD_RE =
  /\b(web|mobile|ui|frontend|react|next\.?js|flexbox|css|align|playground|open\s*project|search|guard|laravel|typescript)\b/i;

function classifyHoverTarget(
  target: EventTarget | null,
  sectionId: string,
): { intent: BooHoverIntent; cardEl: HTMLElement | null } {
  if (!(target instanceof HTMLElement)) {
    return { intent: null, cardEl: null };
  }

  const explicit = target.closest<HTMLElement>("[data-boo-intent]");
  if (explicit) {
    const val = explicit.dataset.booIntent;
    if (val === "qa" || val === "ui") {
      return { intent: val, cardEl: explicit };
    }
  }

  const card = target.closest<HTMLElement>(
    'a[href*="/projects/"], article, .rounded-3xl, .rounded-2xl, button, a',
  );
  if (!card) return { intent: null, cardEl: null };

  const text = (card.textContent || "").slice(0, 420);
  const href = card.getAttribute("href") || "";

  if (sectionId === "bento") {
    if (card.matches("a[href*='/projects/']") && !QA_KEYWORD_RE.test(text + " " + href)) {
      return { intent: "ui", cardEl: card };
    }
    return QA_KEYWORD_RE.test(text + " " + href)
      ? { intent: "qa", cardEl: card }
      : { intent: "ui", cardEl: card };
  }

  if (sectionId === "experiments") {
    return QA_KEYWORD_RE.test(text)
      ? { intent: "qa", cardEl: card }
      : { intent: "ui", cardEl: card };
  }

  if (sectionId === "works") {
    if (QA_KEYWORD_RE.test(text + " " + href)) {
      return { intent: "qa", cardEl: card };
    }
    if (UI_KEYWORD_RE.test(text + " " + href) || card.matches("a, button")) {
      return { intent: "ui", cardEl: card };
    }
    return { intent: "qa", cardEl: card };
  }

  if (QA_KEYWORD_RE.test(text)) {
    return { intent: "qa", cardEl: card };
  }
  if (card.matches("a, button")) {
    return { intent: "ui", cardEl: card };
  }
  return { intent: null, cardEl: null };
}

export function useCatStage(): UseCatStageResult {
  const [mode, setMode] = useState<CatMode>("door-entry");
  const [source, setSource] = useState<BooInputSource>("scroll");
  const [companionVisible, setCompanionVisible] = useState(false);
  const [doorVisible, setDoorVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [pokeTick, setPokeTick] = useState(0);
  const [escaped, setEscaped] = useState(false);

  const metricsRef = useRef<BooScrollMetrics>({
    scrollProgress: 0,
    journeyProgress: 0,
    scrollVelocity: 0,
    scrollY: 0,
    inFooter: false,
    highlightX: 0,
    pastHeroThreshold: false,
    pointerX: 0,
    pointerY: 0,
  });

  const lastScrollYRef = useRef(0);
  const lastScrollTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const pokeActiveRef = useRef(false);
  const hoverIntentRef = useRef<BooHoverIntent>(null);
  const inDoorEntryWindowRef = useRef(false);
  const inFooterRef = useRef(false);
  const scrollActiveRef = useRef(false);
  const isIdleNapRef = useRef(false);
  const companionVisibleRef = useRef(false);
  const doorPlayedOnceRef = useRef(false);

  const lastModeRef = useRef<CatMode>("door-entry");
  const lastSourceRef = useRef<BooInputSource>("scroll");

  const pokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollDecayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const napTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const escapeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncMode = useCallback(() => {
    const resolved = resolveCatMode({
      pokeActive: pokeActiveRef.current,
      hoverIntent: hoverIntentRef.current,
      inDoorEntryWindow: inDoorEntryWindowRef.current,
      inFooter: inFooterRef.current,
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
        metricsRef.current.pastHeroThreshold &&
        !pokeActiveRef.current &&
        !hoverIntentRef.current &&
        !inDoorEntryWindowRef.current
      ) {
        isIdleNapRef.current = true;
        scrollActiveRef.current = false;
        syncMode();
      }
    }, NAP_IDLE_MS);
  }, [syncMode]);

  const startCornerDoorEntry = useCallback(
    (reduced: boolean) => {
      doorPlayedOnceRef.current = true;
      inDoorEntryWindowRef.current = true;
      setDoorVisible(!reduced);
      syncMode();

      if (doorTimerRef.current) clearTimeout(doorTimerRef.current);
      doorTimerRef.current = setTimeout(() => {
        inDoorEntryWindowRef.current = false;
        setDoorVisible(false);
        syncMode();
        resetNapTimer();
      }, reduced ? 400 : DOOR_ENTRY_DURATION_MS);
    },
    [resetNapTimer, syncMode],
  );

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
    if (typeof window === "undefined" || isMobile) return;
    const onPointerMove = (e: PointerEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      metricsRef.current.pointerX = (e.clientX / vw) * 2 - 1;
      metricsRef.current.pointerY = (e.clientY / vh) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [isMobile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sampleScroll = () => {
      rafRef.current = null;
      const now = performance.now();
      const y = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const docHeight = Math.max(vh, document.documentElement.scrollHeight);

      const heroEl = document.getElementById("home");
      const heroHeight = heroEl ? Math.max(1, heroEl.offsetHeight) : vh;
      const progress = Math.max(0, y / heroHeight);

      // Deterministic 0..1 journey mapped strictly to user scroll between Hero exit and page end
      const journeyStart = heroHeight * HERO_EXIT_THRESHOLD;
      const journeyEnd = Math.max(journeyStart + 120, docHeight - vh);
      const journeyProgress = Math.max(
        0,
        Math.min(1, (y - journeyStart) / (journeyEnd - journeyStart)),
      );

      const prevScrollY = lastScrollYRef.current;
      const dt = Math.max(1, now - (lastScrollTimeRef.current || now));
      const deltaY = y - prevScrollY;
      const rawVelocity = deltaY / dt;
      const smoothedVelocity =
        metricsRef.current.scrollVelocity * 0.65 + rawVelocity * 0.35;

      const footerEl = document.getElementById("footer");
      const inFooter = footerEl
        ? footerEl.getBoundingClientRect().top <= vh * 0.84
        : false;
      inFooterRef.current = inFooter;

      const pastHero = progress >= HERO_EXIT_THRESHOLD;

      metricsRef.current.scrollProgress = progress;
      metricsRef.current.journeyProgress = journeyProgress;
      metricsRef.current.scrollVelocity = smoothedVelocity;
      metricsRef.current.scrollY = y;
      metricsRef.current.inFooter = inFooter;
      metricsRef.current.pastHeroThreshold = pastHero;

      lastScrollYRef.current = y;
      lastScrollTimeRef.current = now;

      const becameVisible = pastHero && !companionVisibleRef.current;
      if (pastHero !== companionVisibleRef.current) {
        companionVisibleRef.current = pastHero;
        setCompanionVisible(pastHero);

        if (pastHero) {
          if (!doorPlayedOnceRef.current && !inFooter) {
            startCornerDoorEntry(motionMq.matches);
          }
        } else {
          inDoorEntryWindowRef.current = false;
          setDoorVisible(false);
          if (doorTimerRef.current) clearTimeout(doorTimerRef.current);
          doorPlayedOnceRef.current = false;
        }
      }

      if (Math.abs(deltaY) > 0.5 || becameVisible) {
        scrollActiveRef.current = !inFooter;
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
    lastScrollTimeRef.current = performance.now();
    sampleScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [resetNapTimer, startCornerDoorEntry, syncMode]);

  useEffect(() => {
    if (typeof window === "undefined" || isMobile) {
      hoverIntentRef.current = null;
      syncMode();
      return;
    }

    const scheduleHover = (intent: BooHoverIntent, cardEl: HTMLElement | null) => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = setTimeout(() => {
        if (cardEl) {
          const rect = cardEl.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          metricsRef.current.highlightX = Math.max(
            -1,
            Math.min(1, (cx / Math.max(1, window.innerWidth)) * 2 - 1),
          );
        }

        if (hoverIntentRef.current !== intent) {
          hoverIntentRef.current = intent;
          if (intent) {
            isIdleNapRef.current = false;
            resetNapTimer();
          }
          syncMode();
        }
      }, HOVER_DEBOUNCE_MS);
    };

    const cleanups: Array<() => void> = [];
    for (const id of INSPECT_SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;

      const onOver = (e: PointerEvent) => {
        const { intent, cardEl } = classifyHoverTarget(e.target, id);
        scheduleHover(intent, cardEl);
      };
      const onFocusIn = (e: FocusEvent) => {
        const { intent, cardEl } = classifyHoverTarget(e.target, id);
        scheduleHover(intent, cardEl);
      };
      const onLeave = () => scheduleHover(null, null);
      const onFocusOut = (e: FocusEvent) => {
        if (!el.contains(e.relatedTarget as Node | null)) {
          scheduleHover(null, null);
        }
      };

      el.addEventListener("pointerover", onOver);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("focusin", onFocusIn);
      el.addEventListener("focusout", onFocusOut);
      cleanups.push(() => {
        el.removeEventListener("pointerover", onOver);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("focusin", onFocusIn);
        el.removeEventListener("focusout", onFocusOut);
      });
    }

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
      hoverIntentRef.current = null;
      isIdleNapRef.current = false;
      inDoorEntryWindowRef.current = false;
      setDoorVisible(false);
      scrollActiveRef.current = true;

      if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (doorTimerRef.current) clearTimeout(doorTimerRef.current);

      if (targetId === "home") {
        companionVisibleRef.current = false;
        metricsRef.current.pastHeroThreshold = false;
        metricsRef.current.journeyProgress = 0;
        doorPlayedOnceRef.current = false;
        setCompanionVisible(false);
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
      if (doorTimerRef.current) clearTimeout(doorTimerRef.current);
    };
  }, []);

  return {
    mode,
    source,
    metricsRef,
    companionVisible,
    doorVisible,
    reducedMotion,
    isMobile,
    pokeTick,
    escaped,
    triggerPoke,
  };
}
