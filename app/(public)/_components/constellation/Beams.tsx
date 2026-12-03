"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  clamp,
  createSoftRadialTexture,
  LIME_HEX,
  SAND_HEX,
} from "./constellation-math";
import type { ConstellationRuntimeState } from "./types";

interface BeamsProps {
  curve: THREE.CatmullRomCurve3;
  runtimeRef: MutableRefObject<ConstellationRuntimeState>;
  isMobile: boolean;
  reducedMotion: boolean;
}

const RADIAL_SEGMENTS = 8;

export function Beams({
  curve,
  runtimeRef,
  isMobile,
  reducedMotion,
}: BeamsProps) {
  const tubularSegments = isMobile ? 140 : 260;
  const pulseCount = isMobile ? 18 : 70;
  const litMeshRef = useRef<THREE.Mesh>(null);
  const glowMeshRef = useRef<THREE.Mesh>(null);
  const pulsePointsRef = useRef<THREE.Points>(null);

  const {
    baseGeometry,
    litGeometry,
    glowGeometry,
    pulseGeometry,
    pulseTexture,
  } = useMemo(() => {
    const baseGeo = new THREE.TubeGeometry(
      curve,
      tubularSegments,
      0.04,
      RADIAL_SEGMENTS,
      false,
    );
    const litGeo = new THREE.TubeGeometry(
      curve,
      tubularSegments,
      0.05,
      RADIAL_SEGMENTS,
      false,
    );
    const glowGeo = new THREE.TubeGeometry(
      curve,
      tubularSegments,
      0.16,
      RADIAL_SEGMENTS,
      false,
    );

    const pPositions = new Float32Array(pulseCount * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));

    const softDot = createSoftRadialTexture(64, 0, 0.45);

    return {
      baseGeometry: baseGeo,
      litGeometry: litGeo,
      glowGeometry: glowGeo,
      pulseGeometry: pGeo,
      pulseTexture: softDot,
    };
  }, [curve, pulseCount, tubularSegments]);

  const tempPoint = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const u = clamp(runtimeRef.current.u, 0, 1);
    const segs = Math.max(
      0,
      Math.min(tubularSegments, Math.floor(u * tubularSegments)),
    );
    const indexCount = segs * RADIAL_SEGMENTS * 6;

    if (litMeshRef.current) {
      litMeshRef.current.geometry.setDrawRange(0, indexCount);
    }
    if (glowMeshRef.current) {
      glowMeshRef.current.geometry.setDrawRange(0, indexCount);
    }

    if (pulsePointsRef.current) {
      const posAttr = pulsePointsRef.current.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      const t = reducedMotion ? 0 : state.clock.elapsedTime;
      const effectiveU = Math.max(0.002, u);

      for (let q = 0; q < pulseCount; q++) {
        const cycle = (t * 0.06 + q / pulseCount) % 1;
        const param = clamp(cycle * effectiveU, 0, 1);
        curve.getPointAt(param, tempPoint);
        posAttr.setXYZ(q, tempPoint.x, tempPoint.y, tempPoint.z);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Base path */}
      <mesh geometry={baseGeometry} frustumCulled={false}>
        <meshBasicMaterial
          color={SAND_HEX}
          opacity={0.22}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Lit path up to u */}
      <mesh ref={litMeshRef} geometry={litGeometry} frustumCulled={false}>
        <meshBasicMaterial color={LIME_HEX} />
      </mesh>

      {/* Outer subtle glow tube up to u (radius 0.16 <= 0.2) */}
      <mesh ref={glowMeshRef} geometry={glowGeometry} frustumCulled={false}>
        <meshBasicMaterial
          color={LIME_HEX}
          opacity={0.07}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Flowing lime energy pulses along the lit segment */}
      <points
        ref={pulsePointsRef}
        geometry={pulseGeometry}
        frustumCulled={false}
      >
        <pointsMaterial
          color={LIME_HEX}
          size={0.28}
          opacity={0.8}
          map={pulseTexture}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
