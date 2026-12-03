"use client";

import type { RefObject } from "react";
import { ArrowDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConstellationStationMeta } from "./types";

interface ConstellationOverlayProps {
  stations: ConstellationStationMeta[];
  activeIndex: number;
  litCount: number;
  totalLessons: number;
  headlineRef: RefObject<HTMLDivElement | null>;
  progressFillRef: RefObject<HTMLDivElement | null>;
  onSelectStation: (index: number) => void;
}

export function ConstellationOverlay({
  stations,
  activeIndex,
  litCount,
  totalLessons,
  headlineRef,
  progressFillRef,
  onSelectStation,
}: ConstellationOverlayProps) {
  const activeStation = stations[activeIndex] ?? stations[0];
  const chapterNumber = String((activeStation?.index ?? 0) + 1).padStart(
    2,
    "0",
  );
  const chapterTitle = activeStation?.chapter.title ?? "";
  const chapterDesc = activeStation?.chapter.description ?? "";

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      {/* Top-left headline + scroll hint: fades out smoothly in first ~7% of scroll */}
      <div className="w-full pt-20 md:pt-24">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div
            ref={headlineRef}
            className="max-w-lg space-y-2.5 transition-opacity duration-75"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EDE6D6]/20 bg-[#07100F]/75 px-3.5 py-1 backdrop-blur-md">
              <Sparkles className="size-3.5 text-[#C4F25E]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#EDE6D6]/85">
                LMS.Studio · Built for Every Generation
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#EDE6D6] leading-[1.06]">
              Knowledge{" "}
              <span className="font-serif italic font-normal text-[#C4F25E]">
                Constellation.
              </span>
            </h2>

            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#C4F25E]">
              Scroll to take off
              <ArrowDown className="size-3.5" />
            </p>
          </div>
        </div>
      </div>

      {/* Right-edge thin progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 h-44 sm:h-56 w-1 rounded-full bg-[#EDE6D6]/15 overflow-hidden"
      >
        <div
          ref={progressFillRef}
          className="w-full rounded-full bg-[#C4F25E] shadow-[0_0_10px_rgba(196,242,94,0.65)]"
          style={{ height: "0%" }}
        />
      </div>

      {/* Bottom HUD card: active chapter title, description, "Lesson k of L", and pills 01..N */}
      <div className="w-full pb-5 sm:pb-7">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="pointer-events-auto rounded-2xl border border-[#EDE6D6]/14 bg-[#0B1716]/82 backdrop-blur-xl px-4 py-4 sm:px-6 sm:py-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="space-y-1.5 min-w-0 max-w-2xl" aria-live="polite">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                  <span className="uppercase tracking-[0.12em] text-[#EDE6D6]/60 truncate max-w-[260px] sm:max-w-sm">
                    LMS.Studio Experience
                  </span>
                  <span className="text-[#EDE6D6]/30">·</span>
                  <span className="rounded-full bg-[#C4F25E]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C4F25E] tabular-nums">
                    Highlight {litCount} of {totalLessons}
                  </span>
                  {activeStation?.chapter.duration && (
                    <>
                      <span className="text-[#EDE6D6]/30">·</span>
                      <span className="text-[#EDE6D6]/65 uppercase tracking-[0.08em]">
                        {activeStation.chapter.duration}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-semibold text-[#EDE6D6] tracking-tight truncate">
                  {chapterNumber}. {chapterTitle}
                </h3>

                <p className="text-xs sm:text-sm text-[#EDE6D6]/72 line-clamp-2 leading-relaxed">
                  {chapterDesc}
                </p>

                {activeStation?.chapter.lessons &&
                  activeStation.chapter.lessons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {activeStation.chapter.lessons
                        .slice(0, 6)
                        .map((lesson, idx) => {
                          const lit = idx < litCount;
                          return (
                            <span
                              key={lesson.id}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                                lit
                                  ? "border-[#C4F25E]/55 bg-[#C4F25E]/15 text-[#EDE6D6]"
                                  : "border-[#EDE6D6]/14 bg-[#07100F]/50 text-[#EDE6D6]/55",
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full transition-colors",
                                  lit ? "bg-[#C4F25E]" : "bg-[#EDE6D6]/30",
                                )}
                              />
                              <span className="truncate max-w-[140px]">
                                {lesson.title}
                              </span>
                            </span>
                          );
                        })}
                    </div>
                  )}
              </div>

              {/* Station jump pills 01..N */}
              <nav
                aria-label="Jump to constellation chapter"
                className="flex flex-wrap items-center gap-1.5 shrink-0"
              >
                {stations.map((station, idx) => {
                  const isActive = idx === activeIndex;
                  const num = String(idx + 1).padStart(2, "0");
                  return (
                    <button
                      key={station.chapter.id}
                      type="button"
                      onClick={() => onSelectStation(idx)}
                      aria-label={`Jump to chapter ${num}: ${station.chapter.title}`}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "h-8 min-w-9 px-2.5 rounded-full font-mono text-xs font-semibold tabular-nums transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F25E]",
                        isActive
                          ? "bg-[#C4F25E] text-[#07100F] shadow-[0_0_16px_rgba(196,242,94,0.45)]"
                          : "border border-[#EDE6D6]/20 bg-[#07100F]/65 text-[#EDE6D6]/75 hover:border-[#C4F25E]/55 hover:text-[#EDE6D6]",
                      )}
                    >
                      {num}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
