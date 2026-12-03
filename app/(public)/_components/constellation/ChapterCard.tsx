"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LIME_HEX, SAND_HEX } from "./constellation-math";
import type { ConstellationChapter, ConstellationRuntimeState } from "./types";

interface ChapterCardProps {
  index: number;
  ui: number;
  chapter: ConstellationChapter;
  runtimeRef: MutableRefObject<ConstellationRuntimeState>;
}

type CardVisualMode = "default" | "active" | "done";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTitleLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }
  if (current) {
    lines.push(current);
  }
  if (lines.length > maxLines) {
    lines.length = maxLines;
  }
  const lastIdx = lines.length - 1;
  if (lastIdx >= 0 && words.join(" ").length > lines.join(" ").length) {
    let trimmed = lines[lastIdx];
    while (
      trimmed.length > 4 &&
      ctx.measureText(`${trimmed}…`).width > maxWidth
    ) {
      trimmed = trimmed.slice(0, -1).trimEnd();
    }
    lines[lastIdx] = `${trimmed}…`;
  }
  return lines;
}

function paintCardCanvas(
  canvas: HTMLCanvasElement,
  chapterNumber: number,
  chapter: ConstellationChapter,
  mode: CardVisualMode,
  dprScale: number,
) {
  const width = 1024;
  const height = 640;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dprScale, 0, 0, dprScale, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const pad = 28;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  const bgGrad = ctx.createLinearGradient(pad, pad, pad, pad + cardH);
  bgGrad.addColorStop(0, "rgba(15, 34, 32, 0.94)");
  bgGrad.addColorStop(1, "rgba(9, 20, 19, 0.96)");
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 34);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  if (mode !== "default") {
    const radial = ctx.createRadialGradient(
      width * 0.25,
      height * 0.2,
      10,
      width * 0.25,
      height * 0.2,
      520,
    );
    radial.addColorStop(0, "rgba(196, 242, 94, 0.14)");
    radial.addColorStop(1, "rgba(196, 242, 94, 0)");
    drawRoundedRect(ctx, pad, pad, cardW, cardH, 34);
    ctx.fillStyle = radial;
    ctx.fill();
  }

  drawRoundedRect(ctx, pad + 1.5, pad + 1.5, cardW - 3, cardH - 3, 33);
  ctx.lineWidth = mode === "active" ? 3.5 : 2.5;
  ctx.strokeStyle =
    mode === "default"
      ? "rgba(237, 230, 214, 0.22)"
      : mode === "active"
        ? LIME_HEX
        : "rgba(196, 242, 94, 0.62)";
  ctx.stroke();

  const innerX = pad + 56;
  const innerW = cardW - 112;

  const pillarLabel = `PILLAR ${String(chapterNumber).padStart(2, "0")}`;
  ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
  const badgeText = mode === "done" ? `${pillarLabel}  ·  ✓` : pillarLabel;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = badgeMetrics.width + 44;
  const badgeH = 48;
  const badgeY = pad + 52;

  drawRoundedRect(ctx, innerX, badgeY, badgeW, badgeH, 24);
  ctx.fillStyle =
    mode === "default"
      ? "rgba(237, 230, 214, 0.08)"
      : "rgba(196, 242, 94, 0.16)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle =
    mode === "default"
      ? "rgba(237, 230, 214, 0.24)"
      : "rgba(196, 242, 94, 0.72)";
  ctx.stroke();

  ctx.fillStyle = mode === "default" ? SAND_HEX : LIME_HEX;
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, innerX + 22, badgeY + badgeH / 2 + 1);

  const rightBadgeText =
    mode === "done" ? "✓ EXPLORED" : chapter.duration.toUpperCase();
  ctx.font = '600 21px "JetBrains Mono", ui-monospace, monospace';
  const dw = ctx.measureText(rightBadgeText).width + 38;
  drawRoundedRect(ctx, innerX + innerW - dw, badgeY, dw, badgeH, 24);
  ctx.fillStyle =
    mode === "default"
      ? "rgba(237, 230, 214, 0.08)"
      : "rgba(196, 242, 94, 0.16)";
  ctx.fill();
  ctx.fillStyle = mode === "default" ? "rgba(237, 230, 214, 0.78)" : LIME_HEX;
  ctx.fillText(
    rightBadgeText,
    innerX + innerW - dw + 19,
    badgeY + badgeH / 2 + 1,
  );

  ctx.font = '400 70px "Instrument Serif", Georgia, serif';
  let lines = wrapTitleLines(ctx, chapter.title, innerW, 2);
  let fontSize = 70;
  if (lines.length === 2 && ctx.measureText(lines[1]).width > innerW * 0.96) {
    fontSize = 60;
    ctx.font = `400 ${fontSize}px "Instrument Serif", Georgia, serif`;
    lines = wrapTitleLines(ctx, chapter.title, innerW, 2);
  }

  ctx.fillStyle = SAND_HEX;
  ctx.textBaseline = "alphabetic";
  const lineHeight = fontSize * 1.1;
  const titleStartY = badgeY + 124;
  lines.forEach((line, idx) => {
    ctx.fillText(line, innerX, titleStartY + idx * lineHeight);
  });

  if (chapter.description) {
    ctx.font = '400 25px "Inter", system-ui, sans-serif';
    const descLines = wrapTitleLines(ctx, chapter.description, innerW, 2);
    ctx.fillStyle = "rgba(237, 230, 214, 0.72)";
    const descStartY = titleStartY + lines.length * lineHeight + 22;
    descLines.forEach((dLine, idx) => {
      ctx.fillText(dLine, innerX, descStartY + idx * 34);
    });
  }

  const lessonCount = chapter.lessons.length;
  const metaLabel = `LMS.Studio · ${lessonCount} ${
    lessonCount === 1 ? "highlight" : "highlights"
  }`;
  const barY = pad + cardH - 64;
  ctx.font = '500 26px "Inter", system-ui, sans-serif';
  ctx.fillStyle = "rgba(237, 230, 214, 0.78)";
  ctx.fillText(metaLabel, innerX, barY - 26);

  const pct = mode === "done" ? 100 : mode === "active" ? 75 : 35;
  const pctLabel =
    mode === "done"
      ? "ACTIVE PILLAR"
      : mode === "active"
        ? "IN FOCUS"
        : "EXPLORE";
  ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = mode === "default" ? "rgba(237, 230, 214, 0.6)" : LIME_HEX;
  const pctWidth = ctx.measureText(pctLabel).width;
  ctx.fillText(pctLabel, innerX + innerW - pctWidth, barY - 26);

  const barH = 12;
  drawRoundedRect(ctx, innerX, barY, innerW, barH, 6);
  ctx.fillStyle = "rgba(237, 230, 214, 0.14)";
  ctx.fill();

  const fillW = Math.max(pct > 0 ? 18 : 0, (innerW * pct) / 100);
  if (fillW > 0) {
    drawRoundedRect(ctx, innerX, barY, fillW, barH, 6);
    ctx.fillStyle =
      mode === "default" ? "rgba(237, 230, 214, 0.55)" : LIME_HEX;
    ctx.fill();
  }
}

export function ChapterCard({
  index,
  ui,
  chapter,
  runtimeRef,
}: ChapterCardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const modeRef = useRef<CardVisualMode>("default");

  const maxAnisotropy = useThree((state) =>
    state.gl.capabilities.getMaxAnisotropy(),
  );

  // One single crisp CanvasTexture per card (no mipmap blur on billboarded mobile cards)
  const { texture, dprScale } = useMemo(() => {
    const scale = 1.5;
    const el = document.createElement("canvas");
    el.width = Math.round(1024 * scale);
    el.height = Math.round(640 * scale);
    paintCardCanvas(el, index + 1, chapter, "default", scale);

    const tex = new THREE.CanvasTexture(el);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
    tex.needsUpdate = true;

    return { texture: tex, dprScale: scale };
  }, [index, chapter, maxAnisotropy]);

  useFrame((state) => {
    const mesh = meshRef.current;
    const mat = materialRef.current;
    if (!mesh || !mat) return;

    const { u, activeIndex, weights } = runtimeRef.current;
    const w = weights[index] ?? 0;

    if (w < 0.02) {
      mesh.visible = false;
      return;
    }

    mesh.visible = true;
    const opacity = Math.min(1, w * 2.4);
    const scale = 0.94 + 0.06 * w;
    mesh.scale.set(scale, scale, 1);
    mat.opacity = opacity;

    const isActive = activeIndex === index;
    const desiredMode: CardVisualMode =
      u > ui + 0.06 ? "done" : isActive && u < ui + 0.06 ? "active" : "default";

    if (desiredMode !== modeRef.current) {
      modeRef.current = desiredMode;
      const mapTex = mat.map as THREE.CanvasTexture | null;
      if (mapTex && mapTex.image instanceof HTMLCanvasElement) {
        paintCardCanvas(
          mapTex.image,
          index + 1,
          chapter,
          desiredMode,
          dprScale,
        );
        mapTex.needsUpdate = true;
      }
    }

    mesh.lookAt(state.camera.position);
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 2.5, 0]}
      renderOrder={5}
      visible={false}
    >
      <planeGeometry args={[4.4, 2.75]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
