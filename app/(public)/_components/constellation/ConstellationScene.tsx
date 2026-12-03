"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { Beams } from "./Beams";
import { CameraRig } from "./CameraRig";
import { createFlightCurve, SCENE_BG_HEX } from "./constellation-math";
import { Station } from "./Station";
import { Stars } from "./Stars";
import type {
  ConstellationRuntimeState,
  ConstellationStationMeta,
} from "./types";

interface ConstellationSceneProps {
  stations: ConstellationStationMeta[];
  targetProgressRef: MutableRefObject<number>;
  mouseNdcRef: MutableRefObject<{ x: number; y: number }>;
  runtimeRef: MutableRefObject<ConstellationRuntimeState>;
  isMobile: boolean;
  reducedMotion: boolean;
  onUiSync: (
    activeIndex: number,
    cur: number,
    litCount: number,
    totalLessons: number,
  ) => void;
  onContextLost: () => void;
}

export default function ConstellationScene({
  stations,
  targetProgressRef,
  mouseNdcRef,
  runtimeRef,
  isMobile,
  reducedMotion,
  onUiSync,
  onContextLost,
}: ConstellationSceneProps) {
  const curve = useMemo(() => createFlightCurve(), []);
  const stationPositions = useMemo(
    () => stations.map((station) => curve.getPointAt(station.ui)),
    [curve, stations],
  );

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = canvasElRef.current;
    if (!el) return;
    const handleLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };
    el.addEventListener("webglcontextlost", handleLost, false);
    return () => {
      el.removeEventListener("webglcontextlost", handleLost, false);
    };
  }, [onContextLost]);

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.5]}
      camera={{
        fov: 58,
        near: 0.1,
        far: 400,
        position: [0, 5.8, 0],
      }}
      gl={{
        antialias: !isMobile,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        canvasElRef.current = gl.domElement;
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onContextLost();
          },
          { once: true },
        );
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[SCENE_BG_HEX]} />
      <fog attach="fog" args={[SCENE_BG_HEX, 40, 170]} />

      <Stars curve={curve} isMobile={isMobile} />
      <Beams
        curve={curve}
        runtimeRef={runtimeRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      {stations.map((station, index) => (
        <Station
          key={station.chapter.id}
          index={index}
          ui={station.ui}
          position={stationPositions[index]}
          chapter={station.chapter}
          runtimeRef={runtimeRef}
          reducedMotion={reducedMotion}
        />
      ))}

      <CameraRig
        curve={curve}
        stations={stations}
        targetProgressRef={targetProgressRef}
        mouseNdcRef={mouseNdcRef}
        runtimeRef={runtimeRef}
        reducedMotion={reducedMotion}
        onUiSync={onUiSync}
      />
    </Canvas>
  );
}
