import type * as THREE_NS from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { BOO_MODEL_PATHS, type BooActionKey, type BooMorphKey } from "@/lib/boo-types";

export interface ThreeBundle {
  THREE: typeof THREE_NS;
  GLTFLoader: typeof import("three/examples/jsm/loaders/GLTFLoader.js").GLTFLoader;
  RoomEnvironment: typeof import("three/examples/jsm/environments/RoomEnvironment.js").RoomEnvironment;
  SkeletonUtils: typeof import("three/examples/jsm/utils/SkeletonUtils.js");
}

let threeBundlePromise: Promise<ThreeBundle> | null = null;
const gltfCache = new Map<string, Promise<GLTF>>();

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function loadThreeBundle(): Promise<ThreeBundle> {
  if (!threeBundlePromise) {
    threeBundlePromise = Promise.all([
      import("three"),
      import("three/examples/jsm/loaders/GLTFLoader.js"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("three/examples/jsm/utils/SkeletonUtils.js"),
    ]).then(([THREE, gltfMod, envMod, skelMod]) => ({
      THREE,
      GLTFLoader: gltfMod.GLTFLoader,
      RoomEnvironment: envMod.RoomEnvironment,
      SkeletonUtils: skelMod,
    }));
  }
  return threeBundlePromise;
}

export async function loadCachedGLTF(url: string): Promise<GLTF> {
  const existing = gltfCache.get(url);
  if (existing) return existing;

  const promise = loadThreeBundle().then(({ GLTFLoader }) => {
    const loader = new GLTFLoader();
    return loader.loadAsync(url);
  });

  gltfCache.set(url, promise);
  promise.catch(() => {
    gltfCache.delete(url);
  });
  return promise;
}

export function preloadBooAssets(): void {
  if (typeof window === "undefined" || !isWebGLAvailable()) return;
  loadCachedGLTF(BOO_MODEL_PATHS.doorway).catch(() => {});
  loadCachedGLTF(BOO_MODEL_PATHS.cat).catch(() => {});
}

export function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const ACTION_ALIASES: Record<BooActionKey, string[]> = {
  door_open_entry: ["door_open_entry", "door_entry", "entry", "greet"],
  compass_tail_loop: ["compass_tail_loop", "compass", "tail_loop", "idle_tail"],
  qa_inspect_pose: ["qa_inspect_pose", "qa_inspect", "inspect"],
  paw_tap_cue: ["paw_tap_cue", "paw_tap", "tap_cue", "ui_hover"],
  poke_react: ["poke_react", "poke", "surprised", "react"],
  nap_curl_loop: ["nap_curl_loop", "nap_curl", "nap", "sleep"],
};

const MORPH_ALIASES: Record<BooMorphKey, string[]> = {
  qa_inspect: ["qa_inspect", "inspect", "focus"],
  ui_hover: ["ui_hover", "hover", "squint", "blink"],
  nap_sleep: ["nap_sleep", "sleep", "nap", "closed"],
  poke_surprised: ["poke_surprised", "surprised", "poke", "wide"],
};

export function findClip(
  clips: THREE_NS.AnimationClip[],
  key: BooActionKey,
  suffix: "" | "_sk" | "_door" = "",
): THREE_NS.AnimationClip | null {
  const candidates = ACTION_ALIASES[key].map((c) => normalizeName(c + suffix));
  if (suffix === "_sk") {
    for (const clip of clips) {
      const nc = normalizeName(clip.name);
      if (candidates.some((cand) => nc === cand)) return clip;
    }
    for (const clip of clips) {
      const nc = normalizeName(clip.name);
      if (nc.endsWith("sk") && ACTION_ALIASES[key].some((c) => nc.includes(normalizeName(c)))) {
        return clip;
      }
    }
    return null;
  }

  if (suffix === "_door") {
    for (const clip of clips) {
      const nc = normalizeName(clip.name);
      if (candidates.some((cand) => nc === cand)) return clip;
    }
    return clips.find((c) => normalizeName(c.name).includes("door")) ?? clips[0] ?? null;
  }

  // Skeletal clips explicitly exclude shape-key ("_sk") and door ("_door") variants
  const rigClips = clips.filter((c) => {
    const nc = normalizeName(c.name);
    return !nc.endsWith("sk") && !nc.endsWith("door");
  });

  for (const clip of rigClips) {
    const nc = normalizeName(clip.name);
    if (candidates.some((cand) => nc === cand)) return clip;
  }
  for (const clip of rigClips) {
    const nc = normalizeName(clip.name);
    if (candidates.some((cand) => nc.includes(cand))) return clip;
  }
  return null;
}

export function findMorphIndices(
  mesh: THREE_NS.Mesh,
): Partial<Record<BooMorphKey, number>> {
  const result: Partial<Record<BooMorphKey, number>> = {};
  if (!mesh.morphTargetInfluences) return result;

  const dict = mesh.morphTargetDictionary;
  const fallbackNames = Array.isArray(mesh.userData?.targetNames)
    ? (mesh.userData.targetNames as string[])
    : [];

  const keys: BooMorphKey[] = [
    "qa_inspect",
    "ui_hover",
    "nap_sleep",
    "poke_surprised",
  ];

  for (const key of keys) {
    const aliases = MORPH_ALIASES[key].map(normalizeName);
    let foundIdx: number | undefined;

    if (dict) {
      for (const [rawName, idx] of Object.entries(dict)) {
        const n = normalizeName(rawName);
        if (aliases.some((a) => n === a || n.includes(a))) {
          foundIdx = idx;
          break;
        }
      }
    }

    if (foundIdx === undefined && fallbackNames.length > 0) {
      const idx = fallbackNames.findIndex((rawName) => {
        const n = normalizeName(rawName);
        return aliases.some((a) => n === a || n.includes(a));
      });
      if (idx >= 0) foundIdx = idx;
    }

    if (
      foundIdx !== undefined &&
      foundIdx >= 0 &&
      foundIdx < mesh.morphTargetInfluences.length
    ) {
      result[key] = foundIdx;
    }
  }

  return result;
}

export interface StudioLightsResult {
  dispose: () => void;
}

/**
 * Editorial 3-point lighting matching the warm ivory doorway and cream coat:
 * front-left warm key, cool right fill, gentle rear rim, and soft RoomEnvironment.
 */
export function setupBooStudioLighting(
  THREE: typeof THREE_NS,
  RoomEnvironment: ThreeBundle["RoomEnvironment"],
  scene: THREE_NS.Scene,
  renderer: THREE_NS.WebGLRenderer,
  options: { envIntensity?: number; keyIntensity?: number } = {},
): StudioLightsResult {
  const disposeEnv = applyRoomEnvironment(
    THREE,
    RoomEnvironment,
    scene,
    renderer,
    options.envIntensity ?? 0.52,
  );

  const hemi = new THREE.HemisphereLight(0xfcfaf6, 0xd8d3cb, 0.78);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff5e6, options.keyIntensity ?? 2.1);
  key.position.set(-2.2, 2.8, 2.6);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdfe9ff, 0.9);
  fill.position.set(2.4, 1.5, 1.8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 1.15);
  rim.position.set(0.3, 2.1, -2.5);
  scene.add(rim);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  return {
    dispose: disposeEnv,
  };
}

export function applyRoomEnvironment(
  THREE: typeof THREE_NS,
  RoomEnvironment: ThreeBundle["RoomEnvironment"],
  scene: THREE_NS.Scene,
  renderer: THREE_NS.WebGLRenderer,
  envIntensity = 0.48,
): () => void {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  const target = pmrem.fromScene(env, 0.04);
  scene.environment = target.texture;
  if ("environmentIntensity" in scene) {
    (scene as THREE_NS.Scene & { environmentIntensity: number }).environmentIntensity =
      envIntensity;
  }
  env.dispose();
  pmrem.dispose();

  return () => {
    scene.environment = null;
    target.dispose();
  };
}

export function disposeObject3D(
  root: THREE_NS.Object3D,
  options: { disposeTextures?: boolean } = {},
): void {
  root.traverse((obj) => {
    const mesh = obj as THREE_NS.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of materials) {
      if (options.disposeTextures) {
        const record = mat as unknown as Record<string, unknown>;
        for (const val of Object.values(record)) {
          if (val && typeof val === "object" && "isTexture" in val) {
            (val as THREE_NS.Texture).dispose();
          }
        }
      }
      mat.dispose();
    }
  });
}
