"use client";

import { useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  clamp,
  getLitLessonCount,
  getOrbitWeight,
  uFromScrollProgress,
} from "./constellation-math";
import type {
  ConstellationRuntimeState,
  ConstellationStationMeta,
} from "./types";

interface CameraRigProps {
  curve: THREE.CatmullRomCurve3;
  stations: ConstellationStationMeta[];
  targetProgressRef: MutableRefObject<number>;
  mouseNdcRef: MutableRefObject<{ x: number; y: number }>;
  runtimeRef: MutableRefObject<ConstellationRuntimeState>;
  reducedMotion: boolean;
  onUiSync: (
    activeIndex: number,
    cur: number,
    litCount: number,
    totalLessons: number,
  ) => void;
}

const UP = new THREE.Vector3(0, 1, 0);
const ORBIT_RADIUS = 10.5;

export function CameraRig({
  curve,
  stations,
  targetProgressRef,
  mouseNdcRef,
  runtimeRef,
  reducedMotion,
  onUiSync,
}: CameraRigProps) {
  const initializedRef = useRef(false);
  const lookRef = useRef(new THREE.Vector3());
  const fovRef = useRef(58);
  const bankRef = useRef(0);
  const mouseSmoothedRef = useRef({ x: 0, y: 0 });
  const lastSyncRef = useRef({
    activeIndex: -1,
    litCount: -1,
    curRounded: -1,
  });

  const vecsRef = useRef({
    basePos: new THREE.Vector3(),
    baseLook: new THREE.Vector3(),
    stationPos: new THREE.Vector3(),
    tangentUi: new THREE.Vector3(),
    right: new THREE.Vector3(),
    orbitPos: new THREE.Vector3(),
    camTargetPos: new THREE.Vector3(),
    lookTarget: new THREE.Vector3(),
    t1: new THREE.Vector3(),
    t2: new THREE.Vector3(),
    camRight: new THREE.Vector3(),
    camUp: new THREE.Vector3(),
  });

  useFrame((state, delta) => {
    const vecs = vecsRef.current;
    const dt = Math.max(1e-4, Math.min(delta, 0.05));
    const prevCur = runtimeRef.current.cur;
    const targetP = clamp(targetProgressRef.current, 0, 1);

    let cur: number;
    if (reducedMotion || !initializedRef.current) {
      cur = targetP;
    } else {
      const follow = 1 - Math.exp(-5.2 * dt);
      let nextCur = prevCur + (targetP - prevCur) * follow;
      // Limit cruise speed so fast scroll flicks glide through planets calmly
      const maxDelta = 0.42 * dt;
      const diff = nextCur - prevCur;
      if (Math.abs(diff) > maxDelta) {
        nextCur = prevCur + Math.sign(diff) * maxDelta;
      }
      cur = nextCur;
    }

    const u = uFromScrollProgress(cur);
    runtimeRef.current.cur = cur;
    runtimeRef.current.u = u;

    // Compute per-station orbit weights and active station (smallest |u - ui|)
    let bestIdx = 0;
    let bestDist = Infinity;
    const weights = runtimeRef.current.weights;

    for (let i = 0; i < stations.length; i++) {
      const ui = stations[i].ui;
      weights[i] = getOrbitWeight(u, ui);
      const dist = Math.abs(u - ui);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    runtimeRef.current.activeIndex = bestIdx;

    const activeStation = stations[bestIdx];
    const activeW = weights[bestIdx] ?? 0;

    // Sync active chapter & live lesson count to HTML overlay only when changed
    const totalLessons = activeStation ? activeStation.chapter.lessons.length : 0;
    const litCount = activeStation
      ? getLitLessonCount(u, activeStation.ui, totalLessons)
      : 0;
    runtimeRef.current.activeLitCount = litCount;
    runtimeRef.current.activeTotalLessons = totalLessons;

    const curRounded = Math.round(cur * 200);
    if (
      lastSyncRef.current.activeIndex !== bestIdx ||
      lastSyncRef.current.litCount !== litCount ||
      lastSyncRef.current.curRounded !== curRounded
    ) {
      lastSyncRef.current.activeIndex = bestIdx;
      lastSyncRef.current.litCount = litCount;
      lastSyncRef.current.curRounded = curRounded;
      onUiSync(bestIdx, cur, litCount, totalLessons);
    }

    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = cam.aspect || 1;
    const isNarrow = aspect < 0.9;
    const orbitRadius = isNarrow
      ? ORBIT_RADIUS / Math.max(0.56, Math.sqrt(aspect))
      : ORBIT_RADIUS;

    // Base spline position and look-ahead
    curve.getPointAt(clamp(u, 0, 1), vecs.basePos);
    vecs.basePos.y += 0.85;

    curve.getPointAt(clamp(u + 0.035, 0, 1), vecs.baseLook);
    vecs.baseLook.y += 0.35;

    // Smooth frontal arc around active station so card & star stay clearly framed
    if (activeStation && activeW > 0.0001) {
      const ui = activeStation.ui;
      curve.getPointAt(ui, vecs.stationPos);
      curve.getTangentAt(ui, vecs.tangentUi).normalize();

      vecs.right.crossVectors(vecs.tangentUi, UP);
      if (vecs.right.lengthSq() < 1e-4) {
        vecs.right.set(1, 0, 0);
      } else {
        vecs.right.normalize();
      }

      const dir = activeStation.index % 2 ? 1 : -1;
      const angle = clamp((u - (ui - 0.055)) / 0.11, 0, 1) * 1.35;

      vecs.orbitPos
        .copy(vecs.stationPos)
        .addScaledVector(vecs.tangentUi, -orbitRadius * Math.cos(angle))
        .addScaledVector(vecs.right, dir * orbitRadius * Math.sin(angle));
      vecs.orbitPos.y += isNarrow ? 1.25 : 1.8;

      vecs.camTargetPos.lerpVectors(vecs.basePos, vecs.orbitPos, activeW);
      vecs.lookTarget.set(
        vecs.stationPos.x,
        vecs.stationPos.y + (isNarrow ? 0.9 : 1.45),
        vecs.stationPos.z,
      );
      vecs.lookTarget.lerpVectors(vecs.baseLook, vecs.lookTarget, activeW);
    } else {
      vecs.camTargetPos.copy(vecs.basePos);
      vecs.lookTarget.copy(vecs.baseLook);
    }

    // Fast-locked look target (frame-rate independent, no whip-lag)
    if (!initializedRef.current || reducedMotion) {
      lookRef.current.copy(vecs.lookTarget);
      initializedRef.current = true;
    } else {
      lookRef.current.lerp(vecs.lookTarget, 1 - Math.exp(-14 * dt));
    }

    // Subtle mouse parallax (±0.32 x, ±0.20 y) on wide viewports when reducedMotion is false
    if (!reducedMotion && !isNarrow) {
      const mouseDamp = 1 - Math.exp(-6 * dt);
      mouseSmoothedRef.current.x +=
        (mouseNdcRef.current.x - mouseSmoothedRef.current.x) * mouseDamp;
      mouseSmoothedRef.current.y +=
        (mouseNdcRef.current.y - mouseSmoothedRef.current.y) * mouseDamp;

      vecs.camRight.crossVectors(
        vecs.t1.copy(lookRef.current).sub(vecs.camTargetPos).normalize(),
        UP,
      );
      if (vecs.camRight.lengthSq() > 1e-4) {
        vecs.camRight.normalize();
        vecs.camUp.crossVectors(vecs.camRight, vecs.t1).normalize();
        vecs.camTargetPos.addScaledVector(
          vecs.camRight,
          mouseSmoothedRef.current.x * 0.32,
        );
        vecs.camTargetPos.addScaledVector(
          vecs.camUp,
          mouseSmoothedRef.current.y * 0.2,
        );
      }
    }

    cam.position.copy(vecs.camTargetPos);
    cam.lookAt(lookRef.current);

    // Gentle smoothed banking along turns, fading flat when framing a planet
    if (!reducedMotion) {
      curve.getTangentAt(clamp(u, 0, 1), vecs.t1);
      curve.getTangentAt(clamp(u + 0.035, 0, 1), vecs.t2);
      const rawBank = clamp(
        (vecs.t1.x * vecs.t2.z - vecs.t1.z * vecs.t2.x) * 6,
        -0.085,
        0.085,
      );
      const targetBank = rawBank * (1 - activeW * 0.92);
      bankRef.current +=
        (targetBank - bankRef.current) * (1 - Math.exp(-6 * dt));
      cam.rotateZ(bankRef.current);
    }

    // Subtle FOV kick without fish-eye distortion
    const scrollSpeed = Math.abs(cur - prevCur) / dt;
    const targetFov = reducedMotion
      ? 58
      : 58 + Math.min(6, scrollSpeed * 18);
    fovRef.current = reducedMotion
      ? 58
      : fovRef.current + (targetFov - fovRef.current) * (1 - Math.exp(-6 * dt));

    if (Math.abs(cam.fov - fovRef.current) > 0.05) {
      cam.fov = fovRef.current;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
