"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  createNebulaGlowTexture,
  createSeededRng,
  createSoftRadialTexture,
  LIME_HEX,
  NEBULA_OLIVE_HEX,
  NEBULA_TEAL_HEX,
  SAND_HEX,
} from "./constellation-math";

interface StarsProps {
  curve: THREE.CatmullRomCurve3;
  isMobile: boolean;
}

interface NebulaSpec {
  position: [number, number, number];
  scale: number;
  opacity: number;
  color: string;
}

export function Stars({ curve, isMobile }: StarsProps) {
  const starCount = isMobile ? 480 : 1700;
  const bokehCount = isMobile ? 60 : 160;
  const nebulaCount = isMobile ? 4 : 14;

  const { starTexture, nebulaTexture, starGeometry, bokehGeometry, nebulae } =
    useMemo(() => {
      const rng = createSeededRng(202604);
      const softDot = createSoftRadialTexture(64, 0, 0.42);
      const nebulaTex = createNebulaGlowTexture(256);

      // 1700 sand stars scattered in sphere radius 70 around random path points
      const starPositions = new Float32Array(starCount * 3);
      const pathPt = new THREE.Vector3();
      for (let i = 0; i < starCount; i++) {
        curve.getPointAt(rng(), pathPt);
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        const radius = 70 * Math.cbrt(rng());
        const sinPhi = Math.sin(phi);
        starPositions[i * 3] = pathPt.x + radius * sinPhi * Math.cos(theta);
        starPositions[i * 3 + 1] = pathPt.y + radius * sinPhi * Math.sin(theta);
        starPositions[i * 3 + 2] = pathPt.z + radius * Math.cos(phi);
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(starPositions, 3),
      );

      // 160 lime bokeh dust points
      const bokehPositions = new Float32Array(bokehCount * 3);
      for (let i = 0; i < bokehCount; i++) {
        curve.getPointAt(rng(), pathPt);
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        const radius = 10 + 48 * Math.cbrt(rng());
        const sinPhi = Math.sin(phi);
        bokehPositions[i * 3] = pathPt.x + radius * sinPhi * Math.cos(theta);
        bokehPositions[i * 3 + 1] =
          pathPt.y + radius * sinPhi * Math.sin(theta);
        bokehPositions[i * 3 + 2] = pathPt.z + radius * Math.cos(phi);
      }
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(bokehPositions, 3),
      );

      // 14 huge nebula sprites (2/3 teal #1C6B62, 1/3 olive-lime #6F9A2C)
      // Offset 25-50 units to the sides of the path
      const up = new THREE.Vector3(0, 1, 0);
      const tangent = new THREE.Vector3();
      const side = new THREE.Vector3();
      const nebulaList: NebulaSpec[] = [];

      for (let i = 0; i < nebulaCount; i++) {
        const t = (i + 0.5) / nebulaCount;
        curve.getPointAt(t, pathPt);
        curve.getTangentAt(t, tangent).normalize();
        side.crossVectors(tangent, up);
        if (side.lengthSq() < 1e-4) {
          side.set(1, 0, 0);
        } else {
          side.normalize();
        }

        const dir = i % 2 === 0 ? 1 : -1;
        const lateralDist = 25 + rng() * 25;
        const verticalOffset = (rng() - 0.5) * 26;

        nebulaList.push({
          position: [
            pathPt.x + side.x * dir * lateralDist,
            pathPt.y + verticalOffset,
            pathPt.z + side.z * dir * lateralDist,
          ],
          scale: isMobile ? 34 + rng() * 18 : 50 + rng() * 40,
          opacity: isMobile ? 0.08 + rng() * 0.05 : 0.1 + rng() * 0.08,
          color: i % 3 === 2 ? NEBULA_OLIVE_HEX : NEBULA_TEAL_HEX,
        });
      }

      return {
        starTexture: softDot,
        nebulaTexture: nebulaTex,
        starGeometry: sGeo,
        bokehGeometry: bGeo,
        nebulae: nebulaList,
      };
    }, [curve, starCount, bokehCount, nebulaCount, isMobile]);

  return (
    <group>
      <points geometry={starGeometry} frustumCulled={false}>
        <pointsMaterial
          color={SAND_HEX}
          size={0.45}
          opacity={0.8}
          map={starTexture}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points geometry={bokehGeometry} frustumCulled={false}>
        <pointsMaterial
          color={LIME_HEX}
          size={1.6}
          opacity={0.14}
          map={starTexture}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {nebulae.map((neb, idx) => (
        <sprite
          key={idx}
          position={neb.position}
          scale={[neb.scale, neb.scale, 1]}
          frustumCulled={false}
        >
          <spriteMaterial
            map={nebulaTexture}
            color={neb.color}
            opacity={neb.opacity}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </sprite>
      ))}
    </group>
  );
}
