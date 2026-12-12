"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type AvatarMood =
  | "welcome"
  | "inspector"
  | "compact"
  | "builder"
  | "curious"
  | "graduate"
  | "architect"
  | "playful"
  | "bowtie"
  | "celebrate";

export type AvatarCostume =
  | "auto"
  | "none"
  | "glasses"
  | "gradcap"
  | "beret"
  | "bowtie";

const COSTUME_BY_MOOD: Record<AvatarMood, Exclude<AvatarCostume, "auto">> = {
  welcome: "none",
  inspector: "glasses",
  compact: "none",
  builder: "beret",
  curious: "none",
  graduate: "gradcap",
  architect: "glasses",
  playful: "none",
  bowtie: "bowtie",
  celebrate: "beret",
};

function createCurvedPlane(
  width: number,
  height: number,
  curveDepth: number,
  segX = 24,
  segY = 16,
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width / 2);
    const ny = y / (height / 2);
    const zCurve =
      Math.cos(nx * Math.PI * 0.42) * curveDepth * (1 - ny * ny * 0.18);
    pos.setZ(i, zCurve);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Synchronous 1024x1024 CanvasTexture builders (using Path2D so there is ZERO async blink/delay!)
 */
function createTorsoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(2, 2); // 512x512 coordinate space
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const torsoClip = new Path2D(
      "M52 478 C66 376 112 340 176 326 H336 C400 340 446 376 460 478 Z",
    );
    ctx.save();
    ctx.clip(torsoClip);
    ctx.fillStyle = "#FAFAFB";
    ctx.fillRect(40, 320, 432, 170);

    ctx.strokeStyle = "#B2B2B8";
    ctx.lineWidth = 5.5;
    [
      "M100 348 Q256 355 412 348",
      "M84 371 Q256 378 428 371",
      "M72 394 Q256 401 440 394",
      "M64 417 Q256 424 448 417",
      "M58 440 Q256 447 454 440",
      "M54 463 Q256 470 458 463",
    ].forEach((d) => ctx.stroke(new Path2D(d)));

    ctx.strokeStyle = "#D4D4D8";
    ctx.lineWidth = 6;
    ctx.stroke(new Path2D("M128 386 Q137 432 138 478"));
    ctx.stroke(new Path2D("M384 386 Q375 432 374 478"));
    ctx.restore();

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 6;
    ctx.stroke(
      new Path2D(
        "M52 478 C66 376 112 340 176 326 H336 C400 340 446 376 460 478",
      ),
    );
    ctx.lineWidth = 5;
    ctx.stroke(new Path2D("M112 392 C126 420 132 450 134 478"));
    ctx.stroke(new Path2D("M400 392 C386 420 380 450 378 478"));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createHeadHijabTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(2, 2);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer charcoal hijab hood
    const hood = new Path2D(
      "M158 294 C140 258 136 208 144 156 C156 84 202 48 256 48 C310 48 356 84 368 156 C376 208 372 258 354 294 C330 326 182 326 158 294 Z",
    );
    ctx.fillStyle = "#454545";
    ctx.fill(hood);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 6;
    ctx.stroke(hood);

    // Undercap peak
    const undercap = new Path2D(
      "M214 114 C232 94 280 94 298 114 C282 104 230 104 214 114 Z",
    );
    ctx.fillStyle = "#1E1E21";
    ctx.fill(undercap);
    ctx.lineWidth = 4;
    ctx.stroke(undercap);

    // Side fabric creases
    ctx.strokeStyle = "#1F1F23";
    ctx.lineWidth = 3.6;
    ctx.stroke(new Path2D("M196 102 C172 134 166 178 172 232"));
    ctx.stroke(new Path2D("M316 102 C340 134 346 178 340 232"));

    // Pure white face contour
    const face = new Path2D(
      "M174 190 C174 128 210 104 256 104 C302 104 338 128 338 190 C338 248 304 288 256 292 C208 288 174 248 174 190 Z",
    );
    ctx.fillStyle = "#FFFFFF";
    ctx.fill(face);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 6;
    ctx.stroke(face);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createNeckDrapeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(2, 2);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const drape = new Path2D(
      "M168 272 C164 284 164 294 170 302 C152 316 146 332 152 346 C128 354 116 364 110 374 C146 404 202 418 258 418 C320 418 378 396 402 368 C392 356 376 348 358 342 C366 326 364 310 352 296 C356 286 354 276 346 268 C324 288 292 298 256 298 C220 298 188 288 168 272 Z",
    );
    ctx.fillStyle = "#454545";
    ctx.fill(drape);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 6;
    ctx.stroke(drape);

    ctx.lineWidth = 5;
    ctx.stroke(
      new Path2D("M168 280 C194 306 232 316 280 310 C312 306 336 294 352 280"),
    );
    ctx.stroke(
      new Path2D("M158 314 C196 340 254 348 318 334 C336 330 350 324 360 318"),
    );
    ctx.stroke(
      new Path2D("M148 346 C188 374 260 384 334 364 C354 358 370 352 380 346"),
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface Avatar3DCanvasProps {
  mood: AvatarMood;
  costume: AvatarCostume;
  trickKey: number;
  allowDragSpin?: boolean;
  onTap?: () => void;
  fallback: React.ReactNode;
}

export function Avatar3DCanvas({
  mood,
  costume,
  trickKey,
  allowDragSpin = true,
  onTap,
  fallback,
}: Avatar3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const moodRef = useRef(mood);
  const costumeRef = useRef(costume);
  const onTapRef = useRef(onTap);
  const trickStartRef = useRef<number>(0);
  const winkUntilRef = useRef<number>(0);
  const expressionIdxRef = useRef<number>(0);

  moodRef.current = mood;
  costumeRef.current = costume;
  onTapRef.current = onTap;

  useEffect(() => {
    if (trickKey > 0) {
      trickStartRef.current = performance.now();
    }
  }, [trickKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(120, container.clientWidth);
    const height = Math.max(120, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    camera.position.set(0, 0.02, 6.2);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const torsoGroup = new THREE.Group();
    rootGroup.add(torsoGroup);

    const headGroup = new THREE.Group();
    rootGroup.add(headGroup);

    // 1. 3D Rounded Hijab Back Volume (tucked cleanly behind front silhouette)
    const hijabBackMat = new THREE.MeshBasicMaterial({ color: 0x454545 });
    const outlineMat = new THREE.MeshBasicMaterial({
      color: 0x111111,
      side: THREE.BackSide,
    });
    const backHijabGeo = new THREE.SphereGeometry(0.72, 36, 28);
    const backHijab = new THREE.Mesh(backHijabGeo, hijabBackMat);
    backHijab.scale.set(0.95, 1.02, 0.72);
    backHijab.position.set(0, 0.52, -0.34);
    headGroup.add(backHijab);

    const backHijabOutline = new THREE.Mesh(backHijabGeo, outlineMat);
    backHijabOutline.scale.set(0.995, 1.065, 0.76);
    backHijabOutline.position.copy(backHijab.position);
    headGroup.add(backHijabOutline);

    // Back torso shell tucked behind front shirt
    const torsoBackGeo = new THREE.SphereGeometry(
      0.96,
      32,
      24,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.55,
    );
    const torsoBackMat = new THREE.MeshBasicMaterial({ color: 0xf4f4f6 });
    const torsoBack = new THREE.Mesh(torsoBackGeo, torsoBackMat);
    torsoBack.scale.set(1.02, 0.68, 0.36);
    torsoBack.position.set(0, -1.28, -0.32);
    torsoGroup.add(torsoBack);

    // 2. Synchronous Curved 3D Line-Art Planes (Torso with shoulders/arms, Head+Hijab, Neck Drape)
    const tTex = createTorsoTexture();
    const hTex = createHeadHijabTexture();
    const dTex = createNeckDrapeTexture();

    const planeSize = 3.2;
    const torsoPlaneGeo = createCurvedPlane(planeSize, planeSize, 0.24);
    const headPlaneGeo = createCurvedPlane(planeSize, planeSize, 0.22);
    const drapePlaneGeo = createCurvedPlane(planeSize, planeSize, 0.28);

    const torsoPlaneMat = new THREE.MeshBasicMaterial({
      map: tTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
    });
    const headPlaneMat = new THREE.MeshBasicMaterial({
      map: hTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
    });
    const drapePlaneMat = new THREE.MeshBasicMaterial({
      map: dTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
    });

    const torsoMesh = new THREE.Mesh(torsoPlaneGeo, torsoPlaneMat);
    torsoMesh.position.set(0, 0, -0.14);
    torsoGroup.add(torsoMesh);

    const headMesh = new THREE.Mesh(headPlaneGeo, headPlaneMat);
    headMesh.position.set(0, 0, -0.02);
    headGroup.add(headMesh);

    const drapeMesh = new THREE.Mesh(drapePlaneGeo, drapePlaneMat);
    drapeMesh.position.set(0, 0, 0.14);
    torsoGroup.add(drapeMesh);

    // 3. Dynamic Expressive Face Features Canvas
    const faceCanvas = document.createElement("canvas");
    faceCanvas.width = 512;
    faceCanvas.height = 512;
    const fCtx = faceCanvas.getContext("2d");
    const faceTex = new THREE.CanvasTexture(faceCanvas);
    faceTex.colorSpace = THREE.SRGBColorSpace;

    const faceFeatureGeo = createCurvedPlane(1.45, 1.45, 0.08, 16, 12);
    const faceFeatureMat = new THREE.MeshBasicMaterial({
      map: faceTex,
      transparent: true,
      depthWrite: false,
    });

    const faceFeatureMesh = new THREE.Mesh(faceFeatureGeo, faceFeatureMat);
    faceFeatureMesh.position.set(0, 0.37, 0.22);
    headGroup.add(faceFeatureMesh);

    const disposables: (
      | THREE.Texture
      | THREE.Material
      | THREE.BufferGeometry
    )[] = [
      hijabBackMat,
      outlineMat,
      backHijabGeo,
      torsoBackGeo,
      torsoBackMat,
      tTex,
      hTex,
      dTex,
      torsoPlaneGeo,
      headPlaneGeo,
      drapePlaneGeo,
      torsoPlaneMat,
      headPlaneMat,
      drapePlaneMat,
      faceTex,
      faceFeatureGeo,
      faceFeatureMat,
    ];

    const drawFaceFeatures = (
      lookX: number,
      lookY: number,
      blink: boolean,
      wink: boolean,
      joyful: boolean,
      curious: boolean,
    ) => {
      if (!fCtx) return;
      fCtx.clearRect(0, 0, 512, 512);
      fCtx.strokeStyle = "#111111";
      fCtx.fillStyle = "#111111";
      fCtx.lineCap = "round";
      fCtx.lineJoin = "round";

      // Cheeks
      fCtx.save();
      fCtx.fillStyle =
        joyful || wink
          ? "rgba(251, 113, 133, 0.28)"
          : "rgba(251, 113, 133, 0.14)";
      fCtx.beginPath();
      fCtx.ellipse(142, 294, 24, 12, 0, 0, Math.PI * 2);
      fCtx.ellipse(370, 294, 24, 12, 0, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.restore();

      // Eyebrows
      fCtx.lineWidth = 10;
      fCtx.beginPath();
      if (curious) {
        fCtx.moveTo(138, 170);
        fCtx.quadraticCurveTo(175, 146, 212, 170);
      } else {
        fCtx.moveTo(138, 184);
        fCtx.quadraticCurveTo(175, 168, 212, 182);
      }
      fCtx.stroke();

      fCtx.beginPath();
      fCtx.moveTo(300, 182);
      fCtx.quadraticCurveTo(337, 168, 374, 184);
      fCtx.stroke();

      // Left Eye
      if (blink || joyful) {
        fCtx.lineWidth = 10;
        fCtx.beginPath();
        if (joyful && !blink) {
          fCtx.moveTo(144, 232);
          fCtx.quadraticCurveTo(178, 206, 212, 232);
        } else {
          fCtx.moveTo(144, 232);
          fCtx.quadraticCurveTo(178, 244, 212, 232);
        }
        fCtx.stroke();
      } else {
        fCtx.lineWidth = 9.5;
        fCtx.beginPath();
        fCtx.moveTo(144, 224);
        fCtx.quadraticCurveTo(178, 200, 212, 224);
        fCtx.stroke();

        fCtx.lineWidth = 7.5;
        fCtx.beginPath();
        fCtx.moveTo(144, 222);
        fCtx.lineTo(130, 210);
        fCtx.moveTo(154, 214);
        fCtx.lineTo(144, 200);
        fCtx.stroke();

        const px = 180 + lookX * 12;
        const py = 234 - lookY * 9;
        fCtx.beginPath();
        fCtx.ellipse(px, py, 20, 23, 0, 0, Math.PI * 2);
        fCtx.fill();

        fCtx.fillStyle = "#FFFFFF";
        fCtx.beginPath();
        fCtx.arc(px - 7, py - 8, 6.5, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.fillStyle = "#111111";
      }

      // Right Eye
      if (blink || wink || joyful) {
        fCtx.lineWidth = 10;
        fCtx.beginPath();
        if ((wink || joyful) && !blink) {
          fCtx.moveTo(300, 232);
          fCtx.quadraticCurveTo(334, 206, 368, 232);
        } else {
          fCtx.moveTo(300, 232);
          fCtx.quadraticCurveTo(334, 244, 368, 232);
        }
        fCtx.stroke();
      } else {
        fCtx.lineWidth = 9.5;
        fCtx.beginPath();
        fCtx.moveTo(300, 224);
        fCtx.quadraticCurveTo(334, 200, 368, 224);
        fCtx.stroke();

        fCtx.lineWidth = 7.5;
        fCtx.beginPath();
        fCtx.moveTo(368, 222);
        fCtx.lineTo(382, 210);
        fCtx.moveTo(358, 214);
        fCtx.lineTo(368, 200);
        fCtx.stroke();

        const px = 332 + lookX * 12;
        const py = 234 - lookY * 9;
        fCtx.beginPath();
        fCtx.ellipse(px, py, 20, 23, 0, 0, Math.PI * 2);
        fCtx.fill();

        fCtx.fillStyle = "#FFFFFF";
        fCtx.beginPath();
        fCtx.arc(px - 7, py - 8, 6.5, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.fillStyle = "#111111";
      }

      // Nose
      fCtx.lineWidth = 9.5;
      fCtx.beginPath();
      fCtx.moveTo(250, 274);
      fCtx.quadraticCurveTo(234, 294, 250, 302);
      fCtx.quadraticCurveTo(262, 306, 274, 300);
      fCtx.stroke();

      // Mouth
      fCtx.lineWidth = 10;
      fCtx.beginPath();
      if (curious) {
        fCtx.ellipse(256, 344, 14, 11, 0, 0, Math.PI * 2);
      } else if (joyful) {
        fCtx.moveTo(196, 332);
        fCtx.quadraticCurveTo(256, 378, 316, 332);
      } else {
        fCtx.moveTo(204, 336);
        fCtx.quadraticCurveTo(256, 368, 308, 336);
      }
      fCtx.stroke();

      faceTex.needsUpdate = true;
    };

    // 4. Clean 3D Accessories
    const inkOnlyMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const charcoalFillMat = new THREE.MeshBasicMaterial({ color: 0x27272a });
    const goldFillMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    disposables.push(inkOnlyMat, charcoalFillMat, goldFillMat);

    // (a) Glasses
    const glassesGroup = new THREE.Group();
    [-0.22, 0.22].forEach((gx) => {
      const fGeo = new THREE.TorusGeometry(0.155, 0.018, 12, 32);
      disposables.push(fGeo);
      const frame = new THREE.Mesh(fGeo, inkOnlyMat);
      frame.scale.set(1.15, 0.88, 1);
      frame.position.set(gx, 0.43, 0.34);
      glassesGroup.add(frame);
    });
    const bridgeGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.12, 10);
    disposables.push(bridgeGeo);
    const bridge = new THREE.Mesh(bridgeGeo, inkOnlyMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.44, 0.34);
    glassesGroup.add(bridge);
    glassesGroup.visible = false;
    headGroup.add(glassesGroup);

    // (b) Graduation Cap
    const gradGroup = new THREE.Group();
    const capBaseGeo = new THREE.CylinderGeometry(0.46, 0.52, 0.22, 28);
    disposables.push(capBaseGeo);
    const capBase = new THREE.Mesh(capBaseGeo, charcoalFillMat);
    capBase.position.set(0, 1.24, -0.02);
    gradGroup.add(capBase);

    const boardGeo = new THREE.BoxGeometry(1.18, 0.06, 1.18);
    disposables.push(boardGeo);
    const board = new THREE.Mesh(boardGeo, inkOnlyMat);
    board.position.set(0, 1.36, -0.02);
    board.rotation.y = Math.PI / 4;
    board.rotation.x = -0.1;
    gradGroup.add(board);

    const tasselGeo = new THREE.CylinderGeometry(0.018, 0.04, 0.38, 12);
    disposables.push(tasselGeo);
    const tassel = new THREE.Mesh(tasselGeo, goldFillMat);
    tassel.position.set(0.55, 1.16, 0.16);
    tassel.rotation.z = -0.16;
    gradGroup.add(tassel);
    gradGroup.visible = false;
    headGroup.add(gradGroup);

    // (c) Artist Beret
    const beretGroup = new THREE.Group();
    const beretGeo = new THREE.SphereGeometry(0.68, 28, 20);
    disposables.push(beretGeo);
    const beretMesh = new THREE.Mesh(beretGeo, charcoalFillMat);
    beretMesh.scale.set(1.1, 0.34, 1.02);
    beretMesh.position.set(0.06, 1.26, 0.02);
    beretMesh.rotation.z = -0.16;
    beretGroup.add(beretMesh);
    const beretOutline = new THREE.Mesh(beretGeo, outlineMat);
    beretOutline.scale.set(1.14, 0.38, 1.06);
    beretOutline.position.copy(beretMesh.position);
    beretOutline.rotation.z = -0.16;
    beretGroup.add(beretOutline);
    beretGroup.visible = false;
    headGroup.add(beretGroup);

    // (d) Case Study Bowtie
    const bowtieGroup = new THREE.Group();
    const bowWingGeo = new THREE.ConeGeometry(0.14, 0.24, 4);
    disposables.push(bowWingGeo);
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(bowWingGeo, inkOnlyMat);
      wing.rotation.z = side * (Math.PI / 2);
      wing.position.set(side * 0.14, -0.82, 0.38);
      bowtieGroup.add(wing);
    });
    const knotGeo = new THREE.SphereGeometry(0.065, 16, 16);
    disposables.push(knotGeo);
    const bowKnot = new THREE.Mesh(knotGeo, charcoalFillMat);
    bowKnot.position.set(0, -0.82, 0.4);
    bowtieGroup.add(bowKnot);
    bowtieGroup.visible = false;
    torsoGroup.add(bowtieGroup);

    // Interaction & Animation State
    const targetLook = { x: 0, y: 0 };
    const smoothLook = { x: 0, y: 0 };
    const dragOffset = { x: 0, y: 0 };
    let isDraggingModel = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let movedDuringDrag = false;
    let nextBlinkAt = performance.now() + 2400;

    const TAP_EXPRESSIONS = ["default", "wink", "happy", "curious"] as const;

    const onGlobalPointerMove = (e: PointerEvent) => {
      if (isDraggingModel) {
        const dx = (e.clientX - dragStartX) / 135;
        const dy = (e.clientY - dragStartY) / 160;
        if (Math.abs(e.clientX - dragStartX) > 4) movedDuringDrag = true;
        dragOffset.y = Math.max(-1.05, Math.min(1.05, dx));
        dragOffset.x = Math.max(-0.45, Math.min(0.45, dy));
        return;
      }
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.45;
      targetLook.x = Math.max(-1, Math.min(1, (e.clientX - cx) / 420));
      targetLook.y = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!allowDragSpin) return;
      isDraggingModel = true;
      movedDuringDrag = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    };

    const triggerTapReaction = () => {
      winkUntilRef.current = performance.now() + 700;
      expressionIdxRef.current =
        (expressionIdxRef.current + 1) % TAP_EXPRESSIONS.length;
      onTapRef.current?.();
    };

    const onGlobalPointerUp = () => {
      if (isDraggingModel && !movedDuringDrag) {
        triggerTapReaction();
      }
      isDraggingModel = false;
    };

    const handleDirectClick = () => {
      if (!allowDragSpin) {
        triggerTapReaction();
      }
    };

    window.addEventListener("pointermove", onGlobalPointerMove, { passive: true });
    window.addEventListener("pointerup", onGlobalPointerUp);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("click", handleDirectClick);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    let rafId = 0;
    const animate = (now: number) => {
      const curMood = moodRef.current;
      const resolvedCostume: Exclude<AvatarCostume, "auto"> =
        costumeRef.current === "auto"
          ? COSTUME_BY_MOOD[curMood]
          : costumeRef.current;

      glassesGroup.visible = resolvedCostume === "glasses";
      gradGroup.visible = resolvedCostume === "gradcap";
      beretGroup.visible = resolvedCostume === "beret";
      bowtieGroup.visible = resolvedCostume === "bowtie";

      if (!isDraggingModel) {
        dragOffset.x *= 0.9;
        dragOffset.y *= 0.9;
      }

      smoothLook.x += (targetLook.x - smoothLook.x) * 0.16;
      smoothLook.y += (targetLook.y - smoothLook.y) * 0.16;

      let isBlink = false;
      if (now >= nextBlinkAt) {
        if (now < nextBlinkAt + 140) {
          isBlink = true;
        } else {
          nextBlinkAt = now + 2600 + Math.random() * 2600;
        }
      }

      const tapExpr = TAP_EXPRESSIONS[expressionIdxRef.current];
      const isCurious = curMood === "curious" || tapExpr === "curious";
      const isJoyful =
        curMood === "celebrate" ||
        curMood === "playful" ||
        tapExpr === "happy";
      const isWink = now < winkUntilRef.current || tapExpr === "wink";

      drawFaceFeatures(
        smoothLook.x,
        -smoothLook.y,
        isBlink,
        isWink,
        isJoyful,
        isCurious,
      );

      let trickSpinY = 0;
      let trickJumpY = 0;
      const trickElapsed = now - trickStartRef.current;
      if (trickStartRef.current > 0 && trickElapsed < 900) {
        const p = trickElapsed / 900;
        const ease = 1 - Math.pow(1 - p, 3);
        trickSpinY = ease * Math.PI * 2;
        trickJumpY = Math.sin(p * Math.PI) * 0.35;
      }

      const idleFloat = Math.sin(now * 0.0024) * 0.035;
      rootGroup.position.y = idleFloat + trickJumpY;

      const headRotY = smoothLook.x * 0.26 + dragOffset.y * 0.68;
      const headRotX = smoothLook.y * 0.16 + dragOffset.x * 0.45;
      headGroup.rotation.y += (headRotY - headGroup.rotation.y) * 0.14;
      headGroup.rotation.x += (headRotX - headGroup.rotation.x) * 0.14;
      headGroup.rotation.z = isCurious ? 0.06 : -headGroup.rotation.y * 0.1;

      rootGroup.rotation.y +=
        (smoothLook.x * 0.12 +
          dragOffset.y * 0.34 +
          trickSpinY -
          rootGroup.rotation.y) *
        0.14;
      rootGroup.rotation.x +=
        (smoothLook.y * 0.06 + dragOffset.x * 0.24 - rootGroup.rotation.x) *
        0.14;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      window.removeEventListener("pointermove", onGlobalPointerMove);
      window.removeEventListener("pointerup", onGlobalPointerUp);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("click", handleDirectClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [allowDragSpin]);

  if (webglFailed) {
    return <>{fallback}</>;
  }

  return (
    <div
      ref={mountRef}
      title={allowDragSpin ? "Drag to rotate in 3D · Click for expressions" : undefined}
      className="w-full h-full touch-none"
    />
  );
}
