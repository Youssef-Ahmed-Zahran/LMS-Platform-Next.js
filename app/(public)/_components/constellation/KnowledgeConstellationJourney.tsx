"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  clamp,
  getStationU,
  scrollProgressFromU,
} from "./constellation-math";
import { ConstellationErrorBoundary } from "./ConstellationErrorBoundary";
import { ConstellationFallbackList } from "./ConstellationFallbackList";
import { ConstellationOverlay } from "./ConstellationOverlay";
import {
  LMS_STUDIO_BRANDING_PLANETS,
  type ConstellationRuntimeState,
  type ConstellationStationMeta,
} from "./types";

const ConstellationScene = dynamic(() => import("./ConstellationScene"), {
  ssr: false,
});

export function KnowledgeConstellationJourney() {
  const planets = LMS_STUDIO_BRANDING_PLANETS;

  const stations = useMemo<ConstellationStationMeta[]>(() => {
    const count = planets.length;
    return planets.map((chapter, index) => ({
      index,
      ui: getStationU(index, count),
      chapter,
    }));
  }, [planets]);

  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const wrapperHeightVh = isMobile
    ? Math.max(480, 115 * planets.length)
    : Math.max(600, 155 * planets.length);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const scrollableHeightRef = useRef(1);

  const targetProgressRef = useRef(0);
  const mouseNdcRef = useRef({ x: 0, y: 0 });
  const runtimeRef = useRef<ConstellationRuntimeState>({
    cur: 0,
    u: 0.015,
    activeIndex: 0,
    activeLitCount: 0,
    activeTotalLessons: planets[0]?.lessons.length ?? 0,
    weights: new Array(planets.length).fill(0),
  });

  const [hudState, setHudState] = useState(() => ({
    activeIndex: 0,
    litCount: 0,
    totalLessons: planets[0]?.lessons.length ?? 0,
  }));

  // Detect viewport breakpoint and prefers-reduced-motion
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateFlags = () => {
      setIsMobile(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    updateFlags();

    mobileQuery.addEventListener("change", updateFlags);
    motionQuery.addEventListener("change", updateFlags);
    return () => {
      mobileQuery.removeEventListener("change", updateFlags);
      motionQuery.removeEventListener("change", updateFlags);
    };
  }, []);

  // Native scroll listener driving normalized progress without layout thrashing
  useEffect(() => {
    const measureScrollable = () => {
      const el = wrapperRef.current;
      if (!el) return;
      scrollableHeightRef.current = Math.max(
        1,
        el.offsetHeight - window.innerHeight,
      );
    };

    const updateScrollProgress = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      targetProgressRef.current = clamp(
        -top / scrollableHeightRef.current,
        0,
        1,
      );
    };

    const handleResize = () => {
      measureScrollable();
      updateScrollProgress();
    };

    measureScrollable();
    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.visualViewport?.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [wrapperHeightVh]);

  // Mouse parallax tracking on desktop when reducedMotion is false
  useEffect(() => {
    if (reducedMotion || isMobile) {
      mouseNdcRef.current = { x: 0, y: 0 };
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      mouseNdcRef.current.x = clamp(nx, -1, 1);
      mouseNdcRef.current.y = clamp(ny, -1, 1);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [reducedMotion, isMobile]);

  const handleUiSync = useCallback(
    (
      activeIndex: number,
      cur: number,
      litCount: number,
      totalLessons: number,
    ) => {
      if (headlineRef.current) {
        const headlineOpacity = clamp(1 - cur / 0.07, 0, 1);
        headlineRef.current.style.opacity = headlineOpacity.toFixed(3);
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.height = `${(clamp(cur, 0, 1) * 100).toFixed(2)}%`;
      }

      setHudState((prev) => {
        if (
          prev.activeIndex === activeIndex &&
          prev.litCount === litCount &&
          prev.totalLessons === totalLessons
        ) {
          return prev;
        }
        return { activeIndex, litCount, totalLessons };
      });
    },
    [],
  );

  // Pill click: smooth-scroll to u = station.ui - 0.005 (mid-orbit)
  const handleSelectStation = useCallback(
    (index: number) => {
      const el = wrapperRef.current;
      const station = stations[index];
      if (!el || !station) return;

      const targetU = station.ui - 0.005;
      const p = scrollProgressFromU(targetU);
      const rect = el.getBoundingClientRect();
      const wrapperTop = window.scrollY + rect.top;
      const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
      const scrollTop = wrapperTop + p * scrollable;

      window.scrollTo({
        top: scrollTop,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [stations, reducedMotion],
  );

  const handleContextLost = useCallback(() => {
    setContextLost(true);
  }, []);

  const fallbackNode = <ConstellationFallbackList chapters={planets} />;

  if (contextLost) {
    return fallbackNode;
  }

  return (
    <ConstellationErrorBoundary fallback={fallbackNode}>
      <section
        aria-label="LMS.Studio Knowledge Constellation 3D Showcase"
        ref={wrapperRef}
        className="relative mt-8 sm:mt-10 left-1/2 -translate-x-1/2 w-screen bg-[#07100F]"
        style={{ height: `${wrapperHeightVh}vh` }}
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          <ConstellationScene
            stations={stations}
            targetProgressRef={targetProgressRef}
            mouseNdcRef={mouseNdcRef}
            runtimeRef={runtimeRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onUiSync={handleUiSync}
            onContextLost={handleContextLost}
          />

          {/* Radial vignette overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(7,16,15,.75) 100%)",
            }}
          />

          <ConstellationOverlay
            stations={stations}
            activeIndex={hudState.activeIndex}
            litCount={hudState.litCount}
            totalLessons={hudState.totalLessons}
            headlineRef={headlineRef}
            progressFillRef={progressFillRef}
            onSelectStation={handleSelectStation}
          />
        </div>
      </section>
    </ConstellationErrorBoundary>
  );
}
