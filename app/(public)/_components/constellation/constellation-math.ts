import * as THREE from "three";

export const SCENE_BG_HEX = "#07100F";
export const SAND_HEX = "#EDE6D6";
export const LIME_HEX = "#C4F25E";
export const TEAL_DARK_HEX = "#1F4D45";
export const NEBULA_TEAL_HEX = "#1C6B62";
export const NEBULA_OLIVE_HEX = "#6F9A2C";
export const MUTED_SATELLITE_HEX = "#8A9A92";

export const PATH_U_START = 0.015;
export const PATH_U_SPAN = 0.95;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * 8-control-point CatmullRomCurve3 flight path.
 */
export function createFlightCurve(): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  for (let k = 0; k <= 7; k++) {
    points.push(
      new THREE.Vector3(
        Math.sin(k * 0.9) * 14,
        Math.cos(k * 0.7) * 5 + k * 0.8,
        -k * 22,
      ),
    );
  }
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

export function getStationU(index: number, totalStations: number): number {
  return 0.12 + index * (0.75 / Math.max(1, totalStations - 1));
}

export function getOrbitWeight(u: number, ui: number): number {
  return (
    smoothstep(ui - 0.072, ui - 0.032, u) *
    (1 - smoothstep(ui + 0.032, ui + 0.072, u))
  );
}

export function getLitLessonCount(
  u: number,
  ui: number,
  lessonCount: number,
): number {
  if (lessonCount <= 0) return 0;
  const progress = clamp((u - (ui - 0.045)) / 0.09, 0, 1);
  return Math.round(progress * lessonCount);
}

export function scrollProgressFromU(u: number): number {
  return clamp((u - PATH_U_START) / PATH_U_SPAN, 0, 1);
}

export function uFromScrollProgress(p: number): number {
  return PATH_U_START + clamp(p, 0, 1) * PATH_U_SPAN;
}

/**
 * Deterministic PRNG for repeatable procedural point distributions in React useMemo.
 */
export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Round soft radial dot texture (used for stars, bokeh dust, and pulses).
 */
export function createSoftRadialTexture(
  size = 64,
  innerStop = 0.0,
  midStop = 0.45,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(innerStop, "rgba(255,255,255,1)");
    gradient.addColorStop(midStop, "rgba(255,255,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Very soft large radial cloud texture for nebula sprites and station halos.
 */
export function createNebulaGlowTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.28, "rgba(255,255,255,0.55)");
    gradient.addColorStop(0.65, "rgba(255,255,255,0.12)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
