"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type * as THREE_NS from "three";
import { BooSprite } from "@/components/simple/boo-sprite";
import { useCatStage } from "@/hooks/use-cat-stage";
import {
  findClip,
  findMorphIndices,
  isWebGLAvailable,
  loadCachedGLTF,
  loadThreeBundle,
  setupBooStudioLighting,
} from "@/lib/boo-gltf";
import {
  BOO_MODEL_PATHS,
  MODE_TO_ACTION,
  type BooActionKey,
  type BooClickReaction,
  type BooMorphKey,
  type BooPose,
  type CatMode,
} from "@/lib/boo-types";
import { playSound } from "@/lib/sound";

interface BooStageProps {
  modalOpen?: boolean;
  toastActive?: boolean;
}

const CLICK_SEQUENCE: BooClickReaction[] = [
  "surprise",
  "wave",
  "twirl",
  "purr",
];
const DOOR_ENTRY_START_X = 0.86;
const DOOR_CAT_REVEAL_DELAY = 0.82;
const DOOR_CAT_EMERGE_DURATION = 0.68;

const ARIA_LABEL_BY_MODE: Record<CatMode, string> = {
  "door-entry": "Boo peeking from the doorway. Click to interact.",
  compass: "Boo tracking your scroll vertically. Click to interact.",
  inspect: "Boo inspecting a QA item. Click to interact.",
  "paw-tap-hover": "Boo pointing at a card. Click to interact.",
  poke: "Boo reacted playfully. Click again for another interaction.",
  nap: "Boo resting. Click to wake.",
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getBooBoxSize(vw: number): { w: number; h: number } {
  if (vw < 640) return { w: 70, h: 68 };
  if (vw < 1024) return { w: 90, h: 86 };
  return { w: 102, h: 98 };
}

function getVerticalBounds(vh: number, boxH: number): { topY: number; bottomY: number } {
  // Keep clear below the liquid-glass navbar and above the bottom-right Sound pill
  const topY = 92;
  const bottomY = Math.max(topY + 40, vh - boxH - 68);
  return { topY, bottomY };
}

function modeToFallbackPose(mode: CatMode, isMoving: boolean): BooPose {
  if (isMoving) return "walk";
  if (mode === "door-entry") return "greet";
  if (mode === "inspect") return "inspect";
  if (mode === "paw-tap-hover" || mode === "poke") return "paw-tap";
  if (mode === "nap") return "nap";
  return "greet";
}

/**
 * Compact portfolio companion mounted along the right edge.
 *
 * - Follows page scroll progress in a smoothed vertical path.
 * - A small side-to-side path and bounded gait make scroll movement feel less mechanical.
 * - Click cycles 4 playful reactions: surprise hop, friendly wave, twirl, purr.
 * - All additive bone offsets restore the exact post-mixer quaternion every tick
 *   so head rotation never accumulates or spins unintentionally.
 */
export function BooStage({
  modalOpen = false,
  toastActive = false,
}: BooStageProps) {
  const {
    mode,
    metricsRef,
    companionVisible,
    doorVisible,
    reducedMotion,
    isMobile,
    pokeTick,
    escaped,
    triggerPoke,
  } = useCatStage();

  const shouldShow =
    companionVisible && !modalOpen && !(isMobile && toastActive);

  const [useFallback, setUseFallback] = useState(false);
  const [fallbackMoving, setFallbackMoving] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [activeReaction, setActiveReaction] = useState<BooClickReaction | null>(null);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const modeRef = useRef<CatMode>(mode);
  const prevModeRef = useRef<CatMode>(mode);
  const doorVisibleRef = useRef(doorVisible);
  const reducedRef = useRef(reducedMotion);
  const mobileRef = useRef(isMobile);
  const escapedRef = useRef(escaped);
  const pokeTickRef = useRef(pokeTick);

  const reactionIdxRef = useRef(0);
  const reactionRef = useRef<BooClickReaction | null>(null);
  const reactionTimerRef = useRef(0);
  const currentYRef = useRef(92);
  const isMovingRef = useRef(false);
  const moveDirRef = useRef<1 | -1>(1);
  const stridePhaseRef = useRef(0);
  const lastHoverTickSoundRef = useRef(0);
  const lastPurrModeRef = useRef(false);
  const doorSoundPlayedRef = useRef(false);

  useEffect(() => {
    const prev = prevModeRef.current;
    prevModeRef.current = mode;
    modeRef.current = mode;

    if (!shouldShow) return;

    const now = performance.now();
    if (mode === "paw-tap-hover" && prev !== "paw-tap-hover") {
      if (now - lastHoverTickSoundRef.current > 1100) {
        lastHoverTickSoundRef.current = now;
        playSound("tick");
      }
    } else if (mode === "nap" && !lastPurrModeRef.current) {
      lastPurrModeRef.current = true;
      playSound("purr");
    } else if (mode !== "nap") {
      lastPurrModeRef.current = false;
    }
  }, [mode, shouldShow]);

  useEffect(() => {
    doorVisibleRef.current = doorVisible;
    if (doorVisible && !doorSoundPlayedRef.current && shouldShow) {
      doorSoundPlayedRef.current = true;
      playSound("door");
    } else if (!doorVisible) {
      doorSoundPlayedRef.current = false;
    }
  }, [doorVisible, shouldShow]);

  useEffect(() => {
    reducedRef.current = reducedMotion;
    mobileRef.current = isMobile;
    escapedRef.current = escaped;
    pokeTickRef.current = pokeTick;
  }, [reducedMotion, isMobile, escaped, pokeTick]);

  // Map page scroll progress to Boo's vertical destination.
  useEffect(() => {
    if (!shouldShow || typeof window === "undefined") {
      isMovingRef.current = false;
      setFallbackMoving(false);
      return;
    }

    let rafId: number | null = null;
    let lastTime = performance.now();

    const { h: hInit } = getBooBoxSize(window.innerWidth);
    const boundsInit = getVerticalBounds(window.innerHeight, hInit);
    const initSpan = boundsInit.bottomY - boundsInit.topY;
    currentYRef.current =
      boundsInit.topY + metricsRef.current.journeyProgress * initSpan;
    let currentX = 0;

    const stepContentPosition = (now: number) => {
      const rawDelta = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      const delta = Math.min(rawDelta, 0.05);

      const vh = window.innerHeight;
      const { h: boxH } = getBooBoxSize(window.innerWidth);
      const { topY, bottomY } = getVerticalBounds(vh, boxH);
      const span = Math.max(1, bottomY - topY);
      const progress = metricsRef.current.journeyProgress;
      const targetY = topY + progress * span;
      const prevY = currentYRef.current;

      if (reducedRef.current || escapedRef.current) {
        currentYRef.current = targetY;
      } else {
        currentYRef.current = damp(currentYRef.current, targetY, 7.5, delta);
      }

      const dy = currentYRef.current - prevY;
      const moving = !reducedRef.current && Math.abs(dy) > 0.35;

      if (moving) {
        moveDirRef.current = dy >= 0 ? 1 : -1;
        const speed = clamp(Math.abs(dy) / Math.max(delta, 0.001), 0, 240);
        stridePhaseRef.current += delta * (4 + (speed / 240) * 7);
        if (!isMovingRef.current) {
          isMovingRef.current = true;
          setFallbackMoving(true);
        }
      } else if (isMovingRef.current && Math.abs(targetY - currentYRef.current) < 1.2) {
        isMovingRef.current = false;
        setFallbackMoving(false);
      }

      const targetX = moving
        ? -((Math.sin(stridePhaseRef.current * 0.5) + 1) / 2) * 10
        : 0;
      currentX = reducedRef.current ? 0 : damp(currentX, targetX, 4, delta);
      if (stageWrapRef.current) {
        stageWrapRef.current.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentYRef.current.toFixed(1)}px, 0)`;

        // Hide Boo smoothly when overlapping the grass/flowers or footer watermark.
        const hideZones = document.querySelectorAll('[data-boo-hide-zone]');
        let hiddenOverZone = false;
        const booTop = currentYRef.current;
        const booBottom = booTop + boxH;
        for (let i = 0; i < hideZones.length; i++) {
          const zRect = hideZones[i].getBoundingClientRect();
          if (booBottom > zRect.top && booTop < zRect.bottom) {
            hiddenOverZone = true;
            break;
          }
        }
        stageWrapRef.current.style.opacity = hiddenOverZone ? "0" : "1";
        stageWrapRef.current.style.transition = "opacity 220ms ease-out";
        stageWrapRef.current.style.visibility = hiddenOverZone ? "hidden" : "visible";
      }

      if (shadowRef.current) {
        const scale = isMovingRef.current ? 0.88 : 1;
        shadowRef.current.style.transform = `translateX(-50%) scaleX(${scale})`;
      }

      rafId = requestAnimationFrame(stepContentPosition);
    };

    const onVis = () => {
      if (document.visibilityState === "visible") lastTime = performance.now();
    };

    rafId = requestAnimationFrame(stepContentPosition);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [shouldShow, metricsRef]);

  // Unified compact WebGL scene (BOO cat only — doorway scenario disabled)
  useEffect(() => {
    if (!shouldShow || useFallback || typeof window === "undefined") return;
    if (!isWebGLAvailable()) {
      setUseFallback(true);
      return;
    }

    const hostEl = canvasHostRef.current;
    if (!hostEl) return;

    let cancelled = false;
    let renderer: THREE_NS.WebGLRenderer | null = null;
    let disposeLighting: (() => void) | null = null;
    let catMixer: THREE_NS.AnimationMixer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let rafId: number | null = null;

    const init = async () => {
      try {
        const [{ THREE, RoomEnvironment, SkeletonUtils }, catGltf] =
          await Promise.all([
            loadThreeBundle(),
            loadCachedGLTF(BOO_MODEL_PATHS.cat),
          ]);
        if (cancelled) return;

        const scene = new THREE.Scene();
        const width = Math.max(1, hostEl.clientWidth);
        const height = Math.max(1, hostEl.clientHeight);

        const camera = new THREE.PerspectiveCamera(28, width / height, 0.05, 10);
        camera.position.set(-0.08, 0.30, 1.54);
        camera.lookAt(0.0, 0.22, 0.0);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        renderer.domElement.setAttribute("aria-hidden", "true");
        hostEl.appendChild(renderer.domElement);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          if (!cancelled) setUseFallback(true);
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);

        const lighting = setupBooStudioLighting(THREE, RoomEnvironment, scene, renderer, {
          envIntensity: 0.56,
          keyIntensity: 2.15,
        });
        disposeLighting = lighting.dispose;

        const catClone = SkeletonUtils.clone(catGltf.scene);
        catClone.position.set(0, 0, 0);
        catClone.visible = true;
        scene.add(catClone);

        const morphMeshes: Array<{
          mesh: THREE_NS.Mesh;
          indices: Partial<Record<BooMorphKey, number>>;
        }> = [];
        catClone.traverse((obj) => {
          const m = obj as THREE_NS.Mesh;
          if (m.isMesh && m.morphTargetInfluences && m.morphTargetInfluences.length > 0) {
            morphMeshes.push({ mesh: m, indices: findMorphIndices(m) });
          }
        });

        const tailBones: THREE_NS.Object3D[] = [];
        for (let i = 1; i <= 8; i++) {
          const bone = catClone.getObjectByName(`tail_0${i}`);
          if (bone) tailBones.push(bone);
        }
        const headBone = catClone.getObjectByName("head") ?? null;
        const pawFL = catClone.getObjectByName("paw_front_L") ?? null;
        const pawFR = catClone.getObjectByName("paw_front_R") ?? null;
        const pawBL = catClone.getObjectByName("paw_back_L") ?? null;
        const pawBR = catClone.getObjectByName("paw_back_R") ?? null;

        const overlayBones = [
          headBone,
          pawFL,
          pawFR,
          pawBL,
          pawBR,
          ...tailBones,
        ].filter((b): b is THREE_NS.Object3D => Boolean(b));

        const postMixerQuats = new Map<THREE_NS.Object3D, THREE_NS.Quaternion>();
        const tmpEuler = new THREE.Euler();
        const tmpQuat = new THREE.Quaternion();

        const applyAdditiveEuler = (
          bone: THREE_NS.Object3D | null,
          rx: number,
          ry: number,
          rz: number,
        ) => {
          if (!bone) return;
          tmpEuler.set(rx, ry, rz, "YXZ");
          tmpQuat.setFromEuler(tmpEuler);
          bone.quaternion.multiply(tmpQuat);
        };

        catMixer = new THREE.AnimationMixer(catClone);
        const actions: Partial<Record<BooActionKey, THREE_NS.AnimationAction>> = {};
        const actionKeys: BooActionKey[] = [
          "door_open_entry",
          "compass_tail_loop",
          "qa_inspect_pose",
          "paw_tap_cue",
          "poke_react",
          "nap_curl_loop",
        ];

        for (const key of actionKeys) {
          const clip = findClip(catGltf.animations, key, "");
          if (clip) {
            actions[key] = createAction(catMixer, clip, key, THREE);
          }
        }

        const updateSize = () => {
          if (!renderer || !hostEl) return;
          const w = Math.max(1, hostEl.clientWidth);
          const h = Math.max(1, hostEl.clientHeight);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h, false);
        };
        resizeObserver = new ResizeObserver(updateSize);
        resizeObserver.observe(hostEl);

        let activeActionKey: BooActionKey | null = null;
        let lastSeenPokeTick = pokeTickRef.current;
        let lastTime = performance.now();
        let phase = 0;
        let entryElapsed = 0;
        let walkBlend = 0;

        let nextBlinkAt = 2.6;
        let blinkTimer = -1;

        const morphWeights: Record<BooMorphKey, number> = {
          qa_inspect: 0,
          ui_hover: 0,
          nap_sleep: 0,
          poke_surprised: 0,
        };
        // Facing softly left toward portfolio content since BOO sits on the right rail
        let yawCurrent = -0.22;
        let hopCurrent = 0;
        let camDistCurrent = 1.54;
        let camYCurrent = 0.30;
        let camLookYCurrent = 0.22;
        let headYawSmooth = 0;
        let headPitchSmooth = 0;
        let headRollSmooth = 0;
        let pawWaveSmooth = 0;
        let catZOffset = doorVisibleRef.current ? -0.42 : 0;

        const switchAction = (nextKey: BooActionKey, instant: boolean) => {
          const next = actions[nextKey];
          const prev = activeActionKey ? actions[activeActionKey] : null;
          if (!next) return;

          if (prev && prev !== next) {
            if (instant) prev.stop();
            else prev.fadeOut(nextKey === "poke_react" ? 0.12 : 0.26);
          }

          next.reset();
          if (instant) {
            next.setEffectiveWeight(1);
            next.play();
          } else {
            next.fadeIn(nextKey === "poke_react" ? 0.09 : 0.26).play();
          }
          if (nextKey === "door_open_entry") {
            entryElapsed = 0;
            catClone.visible = false;
            catZOffset = -0.42;
            catClone.position.z = catZOffset;
          }
          activeActionKey = nextKey;
        };

        switchAction(MODE_TO_ACTION[modeRef.current], true);

        const tick = (now: number) => {
          if (cancelled || !catMixer || !renderer) return;
          const rawDelta = Math.max(0, (now - lastTime) / 1000);
          lastTime = now;
          const delta = Math.min(rawDelta, 0.05);

          const curMode = modeRef.current;
          const reduced = reducedRef.current;
          const mobile = mobileRef.current;
          const moving = isMovingRef.current && !reduced;
          const showDoor = doorVisibleRef.current && !reduced;
          const reaction = curMode === "poke" ? reactionRef.current : null;

          // Resolve clip by active click reaction first, then scroll movement, then mode
          let desiredActionKey: BooActionKey = MODE_TO_ACTION[curMode];
          if (reaction === "wave") desiredActionKey = "paw_tap_cue";
          else if (reaction === "purr") desiredActionKey = "nap_curl_loop";
          else if (reaction === "twirl") desiredActionKey = "compass_tail_loop";
          else if (moving) desiredActionKey = "compass_tail_loop";

          const newPoke = pokeTickRef.current !== lastSeenPokeTick;
          if (newPoke) {
            lastSeenPokeTick = pokeTickRef.current;
            reactionTimerRef.current = 0;
            switchAction(desiredActionKey, reduced);
          } else if (desiredActionKey !== activeActionKey) {
            switchAction(desiredActionKey, reduced || escapedRef.current);
          }

          if (reaction) {
            reactionTimerRef.current += delta;
          }

          // Restore post-mixer bone quaternions before advancing so overlays never accumulate
          for (const bone of overlayBones) {
            const saved = postMixerQuats.get(bone);
            if (saved) bone.quaternion.copy(saved);
          }

          const vel = metricsRef.current.scrollVelocity;
          const speed = clamp(Math.abs(vel), 0, 2.2);
          const activeAct = activeActionKey ? actions[activeActionKey] : null;
          if (activeAct) {
            if (reduced) {
              activeAct.timeScale = 0;
            } else if (activeActionKey === "compass_tail_loop") {
              activeAct.timeScale = moving ? 1.15 : 0.4 + speed * 0.65;
            } else if (activeActionKey === "door_open_entry") {
              activeAct.timeScale = 0.92;
            } else if (activeActionKey === "paw_tap_cue") {
              activeAct.timeScale = 0.85;
            } else if (activeActionKey === "nap_curl_loop") {
              activeAct.timeScale = 0.6;
            } else {
              activeAct.timeScale = 1.0;
            }
          }

          const waitingForDoor = false;
          if (!reduced && !waitingForDoor) {
            phase += delta;
            catMixer.update(delta);
          } else {
            catMixer.update(0);
          }

          for (const bone of overlayBones) {
            const existing = postMixerQuats.get(bone);
            if (existing) existing.copy(bone.quaternion);
            else postMixerQuats.set(bone, bone.quaternion.clone());
          }

          const targetCamDist = 1.52;
          const targetCamY = 0.30;
          const targetLookY = 0.22;
          camDistCurrent = reduced ? targetCamDist : damp(camDistCurrent, targetCamDist, 4.5, delta);
          camYCurrent = reduced ? targetCamY : damp(camYCurrent, targetCamY, 4.5, delta);
          camLookYCurrent = reduced ? targetLookY : damp(camLookYCurrent, targetLookY, 4.5, delta);
          camera.position.set(-0.08, camYCurrent, camDistCurrent);
          camera.lookAt(0.0, camLookYCurrent, 0.0);

          // Keep the walk cycle in step with Boo's damped travel.
          const targetWalkBlend = moving ? 1 : 0;
          walkBlend = reduced ? 0 : damp(walkBlend, targetWalkBlend, 10, delta);
          if (walkBlend > 0.01) {
            const swing = Math.sin(stridePhaseRef.current) * 0.28 * walkBlend;
            applyAdditiveEuler(pawFL, swing, 0, 0);
            applyAdditiveEuler(pawBR, swing * 0.82, 0, 0);
            applyAdditiveEuler(pawFR, -swing, 0, 0);
            applyAdditiveEuler(pawBL, -swing * 0.82, 0, 0);
          }

          // Playful vertical hop ONLY for click "surprise" (plus tiny gentle twirl lift)
          let targetHop = 0;
          if (!reduced && reaction === "surprise") {
            const t = clamp(reactionTimerRef.current / 0.52, 0, 1);
            targetHop = Math.sin(t * Math.PI) * 0.048;
          } else if (!reduced && reaction === "twirl") {
            const t = clamp(reactionTimerRef.current / 0.82, 0, 1);
            targetHop = Math.sin(t * Math.PI) * 0.022;
          }
          hopCurrent = reduced ? 0 : damp(hopCurrent, targetHop, 16, delta);
          const walkBounce =
            Math.max(0, Math.sin(stridePhaseRef.current * 2)) * 0.012 * walkBlend;
          catClone.position.y = hopCurrent + walkBounce;
          catClone.position.x = 0;
          catClone.rotation.z =
            moving && walkBlend > 0
              ? Math.sin(stridePhaseRef.current) * 0.018 * walkBlend
              : 0;

          // Body faces gently left toward page content; performs one clean 360° body twirl on click "twirl"
          let targetYaw = curMode === "door-entry" ? -0.10 : curMode === "nap" ? -0.28 : -0.22;
          if (!reduced && reaction === "twirl") {
            const twirlT = clamp(reactionTimerRef.current / 0.85, 0, 1);
            const eased = twirlT < 0.5
              ? 4 * twirlT * twirlT * twirlT
              : 1 - Math.pow(-2 * twirlT + 2, 3) / 2;
            targetYaw = -0.22 + eased * Math.PI * 2;
          } else if (curMode === "inspect") {
            targetYaw = clamp(metricsRef.current.highlightX * 0.16 - 0.18, -0.34, 0.1);
          }
          // Snap yaw cleanly when leaving twirl so it never unwinds backward
          if (reaction !== "twirl" && Math.abs(yawCurrent - targetYaw) > Math.PI) {
            yawCurrent = targetYaw;
          }
          yawCurrent = reduced
            ? targetYaw
            : reaction === "twirl"
              ? targetYaw
              : damp(yawCurrent, targetYaw, 5.5, delta);
          catClone.rotation.y = yawCurrent;

          let targetZ = 0;
          if (activeActionKey === "door_open_entry" && showDoor) {
            const emergeT = easeOutCubic(
              clamp(
                (entryElapsed - DOOR_CAT_REVEAL_DELAY) / DOOR_CAT_EMERGE_DURATION,
                0,
                1,
              ),
            );
            catClone.visible = entryElapsed >= DOOR_CAT_REVEAL_DELAY;
            targetZ = -0.42 + emergeT * 0.36;
          } else {
            catClone.visible = true;
            if (activeActionKey === "door_open_entry") targetZ = -0.22;
          }
          catZOffset = reduced ? targetZ : damp(catZOffset, targetZ, 5.5, delta);
          catClone.position.z = catZOffset;

          // Natural gentle blink & sweet smile (`ui_hover`)
          let blinkWeight = 0;
          if (!reduced && curMode !== "nap" && reaction !== "surprise" && reaction !== "purr") {
            if (phase >= nextBlinkAt && blinkTimer < 0) {
              blinkTimer = 0;
            }
            if (blinkTimer >= 0) {
              blinkTimer += delta;
              const blinkDur = 0.26;
              if (blinkTimer >= blinkDur) {
                blinkTimer = -1;
                nextBlinkAt = phase + 3.4 + Math.random() * 2.1;
              } else {
                blinkWeight = Math.sin((blinkTimer / blinkDur) * Math.PI) * 0.64;
              }
            }
          }

          const wantQa = curMode === "inspect" ? 0.88 : 0;
          const wantSmile =
            curMode === "door-entry"
              ? 0.2
              : curMode === "paw-tap-hover" || reaction === "wave" || reaction === "twirl"
                ? 0.42
                : 0;
          const wantHover = curMode === "nap" || reaction === "surprise" || reaction === "purr"
            ? 0
            : Math.min(0.82, Math.max(wantSmile, blinkWeight));
          const wantNap = curMode === "nap" || reaction === "purr" ? 1.0 : 0;
          const wantPoke =
            reaction === "surprise"
              ? reduced
                ? 0.85
                : Math.max(0, 1 - Math.max(0, (reactionTimerRef.current - 0.55) / 0.85))
              : 0;

          const mRate = blinkTimer >= 0 ? 22 : reaction === "surprise" ? 16 : 7.5;
          morphWeights.qa_inspect = reduced ? wantQa : damp(morphWeights.qa_inspect, wantQa, mRate, delta);
          morphWeights.ui_hover = reduced ? wantSmile : damp(morphWeights.ui_hover, wantHover, mRate, delta);
          morphWeights.nap_sleep = reduced ? wantNap : damp(morphWeights.nap_sleep, wantNap, 7, delta);
          morphWeights.poke_surprised = reduced ? wantPoke : damp(morphWeights.poke_surprised, wantPoke, mRate, delta);

          for (const { mesh, indices } of morphMeshes) {
            if (!mesh.morphTargetInfluences) continue;
            (Object.keys(morphWeights) as BooMorphKey[]).forEach((k) => {
              const idx = indices[k];
              if (idx !== undefined) {
                mesh.morphTargetInfluences![idx] = morphWeights[k];
              }
            });
          }

          // Bounded left–right head look (±13° max — NEVER spins 360°)
          let targetHeadYaw = 0;
          let targetHeadPitch = 0;
          let targetHeadRoll = 0;
          if (!reduced && curMode !== "nap" && reaction !== "purr") {
            if (curMode === "door-entry") {
              targetHeadYaw = Math.sin(phase * 1.45) * 0.22;
              targetHeadRoll = Math.sin(phase * 1.05) * 0.045;
            } else if (curMode === "inspect") {
              targetHeadYaw = clamp(metricsRef.current.highlightX * 0.14, -0.18, 0.18);
              targetHeadRoll = 0.1;
            } else if (moving) {
              // Subtle vertical nod matching scroll direction (down / up)
              targetHeadPitch = moveDirRef.current * 0.09;
            } else if (!mobile) {
              targetHeadYaw = clamp(metricsRef.current.pointerX * 0.12, -0.16, 0.16);
              targetHeadPitch = clamp(metricsRef.current.pointerY * 0.05, -0.06, 0.06);
            }
          }
          headYawSmooth = damp(headYawSmooth, targetHeadYaw, 6, delta);
          headPitchSmooth = damp(headPitchSmooth, targetHeadPitch, 6, delta);
          headRollSmooth = damp(headRollSmooth, targetHeadRoll, 6, delta);
          applyAdditiveEuler(headBone, headPitchSmooth, headYawSmooth, headRollSmooth);

          // Smooth gentle paw wave
          const wantWave =
            !reduced &&
            !moving &&
            (curMode === "door-entry" || curMode === "paw-tap-hover" || reaction === "wave");
          const targetPawWave = wantWave
            ? Math.sin(phase * (reaction === "wave" ? 6.2 : curMode === "paw-tap-hover" ? 4.8 : 2.6)) *
              (reaction === "wave" ? 0.12 : 0.075)
            : 0;
          pawWaveSmooth = damp(pawWaveSmooth, targetPawWave, 7.5, delta);
          if (Math.abs(pawWaveSmooth) > 0.001) {
            applyAdditiveEuler(pawFR, pawWaveSmooth, 0, 0);
          }

          // 8-segment tail sway synced to vertical scroll velocity / purr
          if (!reduced && tailBones.length > 0 && curMode !== "nap") {
            const amp = reaction === "purr" ? 0.03 : moving ? 0.055 : 0.015 + speed * 0.035;
            const tPhase = moving ? stridePhaseRef.current * 0.72 : phase * 2.2;
            const bias = moving
              ? -moveDirRef.current * 0.03
              : clamp(metricsRef.current.highlightX * 0.03, -0.05, 0.05);
            for (let i = 0; i < tailBones.length; i++) {
              const w = (i + 1) / tailBones.length;
              applyAdditiveEuler(tailBones[i], 0, 0, Math.sin(tPhase - i * 0.42) * amp * w + bias * w);
            }
          }

          renderer.render(scene, camera);
          rafId = requestAnimationFrame(tick);
        };

        const onVis = () => {
          if (document.visibilityState === "visible") lastTime = performance.now();
        };

        rafId = requestAnimationFrame(tick);
        document.addEventListener("visibilitychange", onVis);

        const prevCleanup = extraCleanup;
        extraCleanup = () => {
          prevCleanup();
          document.removeEventListener("visibilitychange", onVis);
          renderer?.domElement.removeEventListener("webglcontextlost", onContextLost);
        };
      } catch {
        if (!cancelled) setUseFallback(true);
      }
    };

    let extraCleanup = () => {};
    init();

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      extraCleanup();
      catMixer?.stopAllAction();
      disposeLighting?.();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [shouldShow, useFallback, metricsRef]);

  const handleActivate = () => {
    // Cycle 4 playful click interactions (wakes immediately if napping)
    const nextReaction: BooClickReaction =
      modeRef.current === "nap"
        ? "surprise"
        : CLICK_SEQUENCE[reactionIdxRef.current % CLICK_SEQUENCE.length];

    if (modeRef.current !== "nap") {
      reactionIdxRef.current = (reactionIdxRef.current + 1) % CLICK_SEQUENCE.length;
    }

    reactionRef.current = nextReaction;
    reactionTimerRef.current = 0;
    setActiveReaction(nextReaction);
    setBurstKey((k) => k + 1);

    if (nextReaction === "twirl") playSound("trick");
    else if (nextReaction === "purr") playSound("purr");
    else if (nextReaction === "wave") playSound("pop");
    else playSound("paw");

    triggerPoke();
  };

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="boo-stage"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion || escaped ? 0.14 : 0.28 }}
          className="fixed inset-y-0 right-0 z-40 pointer-events-none"
        >
          {/* Boo follows the current section along the page edge. */}
          <div
            ref={stageWrapRef}
            className="relative pr-2 w-fit will-change-transform origin-center pointer-events-none"
          >
            <button
              type="button"
              onClick={handleActivate}
              aria-label={ARIA_LABEL_BY_MODE[mode]}
              data-cat-mode={mode}
              data-cat-reaction={activeReaction ?? undefined}
              className="pointer-events-auto relative cursor-pointer min-w-[44px] min-h-[44px] rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-page)] transition-[width,height] duration-300 block w-[70px] h-[68px] sm:w-[90px] sm:h-[86px] lg:w-[102px] lg:h-[98px]"
            >
              {/* Soft grounded shadow disk underneath BOO */}
              <span
                ref={shadowRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[6px] left-1/2 -translate-x-1/2 w-[52%] h-[6px] rounded-full bg-black/[0.12] blur-[3.5px] transition-transform duration-150"
              />

              {/* Floating sleepy Zzz cue when Boo is napping after idle */}
              <AnimatePresence>
                {mode === "nap" && !reducedMotion && (
                  <motion.span
                    key="boo-nap-zzz"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="pointer-events-none absolute -top-2 left-[14%] z-20 select-none font-display font-bold text-[#111111]/75"
                  >
                    {[
                      { ch: "z", size: "text-[10px]", delay: 0, dx: -2 },
                      { ch: "z", size: "text-[12px]", delay: 0.65, dx: 4 },
                      { ch: "Z", size: "text-[14px]", delay: 1.3, dx: 10 },
                    ].map((item, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, y: 8, x: 0, scale: 0.7 }}
                        animate={{
                          opacity: [0, 0.9, 0],
                          y: [8, -14, -28],
                          x: [0, item.dx, item.dx + 4],
                          scale: [0.7, 1, 0.85],
                        }}
                        transition={{
                          duration: 2.2,
                          delay: item.delay,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                        className={`absolute left-0 top-0 leading-none ${item.size}`}
                      >
                        {item.ch}
                      </motion.span>
                    ))}
                  </motion.span>
                )}
              </AnimatePresence>

              {/* Subtle minimal dot-puff micro-cue on click (pure geometry, zero text) */}
              <AnimatePresence>
                {burstKey > 0 && !reducedMotion && (
                  <motion.span
                    key={burstKey}
                    aria-hidden="true"
                    initial={{ opacity: 0.9, scale: 0.6 }}
                    animate={{ opacity: 0, scale: 1.45 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <span className="absolute top-[16%] left-[20%] w-1.5 h-1.5 rounded-full bg-rose-300/80" />
                    <span className="absolute top-[10%] right-[24%] w-1.5 h-1.5 rounded-full bg-amber-300/80" />
                    <span className="absolute top-[36%] left-[8%] w-1 h-1 rounded-full bg-[#111111]/45" />
                    <span className="absolute top-[30%] right-[10%] w-1 h-1 rounded-full bg-rose-200/90" />
                  </motion.span>
                )}
              </AnimatePresence>

              {useFallback ? (
                <div className="w-full h-full flex items-end justify-center p-1">
                  <motion.div
                    animate={
                      fallbackMoving && !reducedMotion
                        ? { y: [0, -2, 0], rotate: [0, 0.8, 0, -0.8, 0] }
                        : { y: 0, rotate: 0 }
                    }
                    transition={
                      fallbackMoving && !reducedMotion
                        ? { duration: 0.5, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.15 }
                    }
                    className="w-full"
                  >
                    <BooSprite pose={modeToFallbackPose(mode, fallbackMoving)} />
                  </motion.div>
                </div>
              ) : (
                <div
                  ref={canvasHostRef}
                  className="relative z-10 w-full h-full pointer-events-none"
                />
              )}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function createAction(
  mixer: THREE_NS.AnimationMixer,
  clip: THREE_NS.AnimationClip,
  key: BooActionKey,
  THREE: typeof THREE_NS,
): THREE_NS.AnimationAction {
  const act = mixer.clipAction(clip);
  if (key === "poke_react" || key === "door_open_entry") {
    act.setLoop(THREE.LoopOnce, 1);
    act.clampWhenFinished = true;
  } else {
    act.setLoop(THREE.LoopRepeat, Infinity);
  }
  return act;
}
