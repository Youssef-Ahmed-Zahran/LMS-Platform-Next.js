"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createNebulaGlowTexture,
  getLitLessonCount,
  LIME_HEX,
  MUTED_SATELLITE_HEX,
  SAND_HEX,
  TEAL_DARK_HEX,
} from "./constellation-math";
import { ChapterCard } from "./ChapterCard";
import type { ConstellationChapter, ConstellationRuntimeState } from "./types";

interface StationProps {
  index: number;
  ui: number;
  position: THREE.Vector3;
  chapter: ConstellationChapter;
  runtimeRef: MutableRefObject<ConstellationRuntimeState>;
  reducedMotion: boolean;
}

const RING_1_RADIUS = 1.9;
const RING_2_RADIUS = 2.4;

export function Station({
  index,
  ui,
  position,
  chapter,
  runtimeRef,
  reducedMotion,
}: StationProps) {
  const starGroupRef = useRef<THREE.Group>(null);
  const icosahedronRef = useRef<THREE.Mesh>(null);
  const innerMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const haloMatRef = useRef<THREE.SpriteMaterial>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const pulseMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const satRefs = useRef<(THREE.Group | null)[]>([]);
  const satMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const satGlowRefs = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const shockArmedRef = useRef(true);
  const shockElapsedRef = useRef(-1);

  const satCount = Math.min(6, chapter.lessons.length);

  const {
    haloTexture,
    limeColor,
    tealDarkColor,
    mutedSatColor,
    ring0Sats,
    ring1Sats,
  } = useMemo(() => {
    const tex = createNebulaGlowTexture(128);
    const r0: { satIndex: number; speed: number; phase: number }[] = [];
    const r1: { satIndex: number; speed: number; phase: number }[] = [];

    for (let j = 0; j < satCount; j++) {
      const dir = j % 2 === 0 ? 1 : -1;
      const speed = dir * (0.45 + (j % 3) * 0.16);
      const phase = (j / Math.max(1, satCount)) * Math.PI * 2;
      if (j % 2 === 0) {
        r0.push({ satIndex: j, speed, phase });
      } else {
        r1.push({ satIndex: j, speed, phase });
      }
    }

    return {
      haloTexture: tex,
      limeColor: new THREE.Color(LIME_HEX),
      tealDarkColor: new THREE.Color(TEAL_DARK_HEX),
      mutedSatColor: new THREE.Color(MUTED_SATELLITE_HEX),
      ring0Sats: r0,
      ring1Sats: r1,
    };
  }, [satCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { u, activeIndex } = runtimeRef.current;
    const isActive = activeIndex === index;
    const isReached = u > ui - 0.02;

    // Star group scale (active station scales to 1.2)
    if (starGroupRef.current) {
      const targetScale = isActive ? 1.2 : 1.0;
      if (reducedMotion) {
        starGroupRef.current.scale.setScalar(targetScale);
      } else {
        const curScale = starGroupRef.current.scale.x;
        const nextScale = curScale + (targetScale - curScale) * 0.12;
        starGroupRef.current.scale.setScalar(nextScale);
      }
    }

    // Wireframe outer icosahedron & inner ring gentle spin
    if (!reducedMotion) {
      const spinDamp = dt;
      if (icosahedronRef.current) {
        icosahedronRef.current.rotation.y += spinDamp * 0.35;
        icosahedronRef.current.rotation.x += spinDamp * 0.15;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z -= spinDamp * 0.25;
      }
    }

    // Inner sphere color (#1F4D45 until reached -> lime)
    if (innerMatRef.current) {
      innerMatRef.current.color.copy(isReached ? limeColor : tealDarkColor);
    }

    // Halo opacity: 0.12 default, 0.30 reached, +0.14 active
    if (haloMatRef.current) {
      const baseOpacity = isReached ? 0.3 : 0.12;
      haloMatRef.current.opacity = baseOpacity + (isActive ? 0.14 : 0);
    }

    // Lesson satellites orbit + sequential illumination
    const litCount = getLitLessonCount(u, ui, satCount);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    for (const sat of ring0Sats) {
      const group = satRefs.current[sat.satIndex];
      const mat = satMatRefs.current[sat.satIndex];
      const glow = satGlowRefs.current[sat.satIndex];
      const angle = sat.phase + t * sat.speed;
      const lit = sat.satIndex < litCount;
      if (group) {
        group.position.set(
          Math.cos(angle) * RING_1_RADIUS,
          Math.sin(angle) * RING_1_RADIUS,
          0,
        );
        group.scale.setScalar(lit ? 1.45 : 1.0);
      }
      if (mat) {
        mat.color.copy(lit ? limeColor : mutedSatColor);
      }
      if (glow) {
        glow.opacity = lit ? 0.65 : 0.12;
      }
    }

    for (const sat of ring1Sats) {
      const group = satRefs.current[sat.satIndex];
      const mat = satMatRefs.current[sat.satIndex];
      const glow = satGlowRefs.current[sat.satIndex];
      const angle = sat.phase + t * sat.speed;
      const lit = sat.satIndex < litCount;
      if (group) {
        group.position.set(
          Math.cos(angle) * RING_2_RADIUS,
          Math.sin(angle) * RING_2_RADIUS,
          0,
        );
        group.scale.setScalar(lit ? 1.45 : 1.0);
      }
      if (mat) {
        mat.color.copy(lit ? limeColor : mutedSatColor);
      }
      if (glow) {
        glow.opacity = lit ? 0.65 : 0.12;
      }
    }

    // Shockwave pulse ring when passing ui (re-arm when u < ui - 0.03)
    const ring = pulseRingRef.current;
    const ringMat = pulseMatRef.current;
    if (ring && ringMat) {
      if (u < ui - 0.03) {
        shockArmedRef.current = true;
      }
      if (!reducedMotion && shockArmedRef.current && u >= ui) {
        shockArmedRef.current = false;
        shockElapsedRef.current = 0;
      }

      if (reducedMotion || shockElapsedRef.current < 0) {
        ring.visible = false;
      } else {
        shockElapsedRef.current += dt;
        const progress = shockElapsedRef.current / 0.9;
        if (progress >= 1) {
          ring.visible = false;
          shockElapsedRef.current = -1;
        } else {
          ring.visible = true;
          const eased = 1 - Math.pow(1 - progress, 3);
          const ringScale = 1 + 9 * eased;
          ring.scale.setScalar(ringScale);
          ringMat.opacity = 0.7 * (1 - progress);
          ring.lookAt(state.camera.position);
        }
      }
    }
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      <group ref={starGroupRef}>
        {/* Wireframe outer icosahedron lattice */}
        <mesh ref={icosahedronRef}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshBasicMaterial
            color={SAND_HEX}
            wireframe
            transparent
            opacity={0.72}
          />
        </mesh>

        {/* Inner planetary core */}
        <mesh>
          <sphereGeometry args={[0.54, 24, 24]} />
          <meshBasicMaterial ref={innerMatRef} color={TEAL_DARK_HEX} />
        </mesh>

        {/* Inner equatorial marker ring */}
        <mesh ref={innerRingRef} rotation={[Math.PI / 2.2, 0.25, 0]}>
          <torusGeometry args={[1.32, 0.011, 8, 56]} />
          <meshBasicMaterial
            color={LIME_HEX}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>

        {/* Additive glow halo */}
        <sprite scale={[6.5, 6.5, 1]}>
          <spriteMaterial
            ref={haloMatRef}
            map={haloTexture}
            color={LIME_HEX}
            opacity={0.12}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>

        {/* Ring 1: tilted (1.2, 0, 0), radius 1.9 */}
        <group rotation={[1.2, 0, 0]}>
          <mesh>
            <torusGeometry args={[RING_1_RADIUS, 0.012, 8, 64]} />
            <meshBasicMaterial
              color={SAND_HEX}
              transparent
              opacity={0.45}
              depthWrite={false}
            />
          </mesh>

          {ring0Sats.map((sat) => (
            <group
              key={chapter.lessons[sat.satIndex]?.id ?? sat.satIndex}
              ref={(el) => {
                satRefs.current[sat.satIndex] = el;
              }}
            >
              <mesh>
                <sphereGeometry args={[0.12, 14, 14]} />
                <meshBasicMaterial
                  ref={(el) => {
                    satMatRefs.current[sat.satIndex] = el;
                  }}
                  color={MUTED_SATELLITE_HEX}
                />
              </mesh>
              <sprite scale={[0.75, 0.75, 1]}>
                <spriteMaterial
                  ref={(el) => {
                    satGlowRefs.current[sat.satIndex] = el;
                  }}
                  map={haloTexture}
                  color={LIME_HEX}
                  opacity={0.12}
                  transparent
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </sprite>
            </group>
          ))}
        </group>

        {/* Ring 2: tilted (0.6, 0, 0.9), radius 2.4 */}
        <group rotation={[0.6, 0, 0.9]}>
          <mesh>
            <torusGeometry args={[RING_2_RADIUS, 0.012, 8, 64]} />
            <meshBasicMaterial
              color={SAND_HEX}
              transparent
              opacity={0.45}
              depthWrite={false}
            />
          </mesh>

          {ring1Sats.map((sat) => (
            <group
              key={chapter.lessons[sat.satIndex]?.id ?? sat.satIndex}
              ref={(el) => {
                satRefs.current[sat.satIndex] = el;
              }}
            >
              <mesh>
                <sphereGeometry args={[0.12, 14, 14]} />
                <meshBasicMaterial
                  ref={(el) => {
                    satMatRefs.current[sat.satIndex] = el;
                  }}
                  color={MUTED_SATELLITE_HEX}
                />
              </mesh>
              <sprite scale={[0.75, 0.75, 1]}>
                <spriteMaterial
                  ref={(el) => {
                    satGlowRefs.current[sat.satIndex] = el;
                  }}
                  map={haloTexture}
                  color={LIME_HEX}
                  opacity={0.12}
                  transparent
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </sprite>
            </group>
          ))}
        </group>

        {/* Billboarded shockwave pulse ring */}
        <mesh ref={pulseRingRef} visible={false}>
          <ringGeometry args={[1, 1.07, 48]} />
          <meshBasicMaterial
            ref={pulseMatRef}
            color={LIME_HEX}
            opacity={0.7}
            transparent
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Chapter card stays crisp at fixed stationPos + (0, 2.5, 0) */}
      <ChapterCard
        index={index}
        ui={ui}
        chapter={chapter}
        runtimeRef={runtimeRef}
      />
    </group>
  );
}
