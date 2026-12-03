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
      {/* Top-left headline + scroll hint: fades out cleanly within the first 7% of scroll */}
      <div className="w-full pt-[4.5rem] sm:pt-24">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div ref={headlineRef} className="max-w-lg space-y-2 will-change-[opacity]">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EDE6D6]/20 bg-[#07100F]/88 md:bg-[#07100F]/75 md:backdrop-blur-md px-3 py-1">
              <Sparkles className="size-3 shrink-0 text-[#C4F25E]" />
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#EDE6D6]/85 whitespace-nowrap">
                LMS.Studio · For All Ages
              </span>
            </div>

            <h2 className="text-[1.7rem] sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#EDE6D6] leading-[1.05]">
              Knowledge{" "}
              <span className="font-serif italic font-normal text-[#C4F25E]">
                Constellation.
              </span>
            </h2>

            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#C4F25E]">
              Scroll to take off
              <ArrowDown className="size-3.5" />
            </p>
          </div>
        </div>
      </div>

      {/* Right-edge thin progress bar (tucked cleanly clear of cards) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 h-28 sm:h-52 w-1 rounded-full bg-[#EDE6D6]/15 overflow-hidden"
      >
        <div
          ref={progressFillRef}
          className="w-full rounded-full bg-[#C4F25E] shadow-[0_0_8px_rgba(196,242,94,0.6)]"
          style={{ height: "0%" }}
        />
      </div>

      {/* Bottom HUD card: compact on mobile so the 3D planet + card shine cleanly */}
      <div className="w-full pb-3 sm:pb-7">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8">
          <div className="pointer-events-auto mr-2.5 sm:mr-0 rounded-2xl border border-[#EDE6D6]/14 bg-[#0B1716]/92 md:bg-[#0B1716]/82 md:backdrop-blur-md px-3.5 py-3 sm:px-6 sm:py-5 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.85)]">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-4">
              <div className="space-y-1 sm:space-y-1.5 min-w-0 max-w-2xl" aria-live="polite">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-xs font-mono">
                  <span className="hidden sm:inline uppercase tracking-[0.12em] text-[#EDE6D6]/60">
                    LMS.Studio Experience
                  </span>
                  <span className="hidden sm:inline text-[#EDE6D6]/30">·</span>
                  <span className="rounded-full bg-[#C4F25E]/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-[#C4F25E] tabular-nums">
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

                <h3 className="text-base sm:text-xl font-semibold text-[#EDE6D6] tracking-tight truncate">
                  {chapterNumber}. {chapterTitle}
                </h3>

                <p className="text-xs sm:text-sm text-[#EDE6D6]/72 line-clamp-1 sm:line-clamp-2 leading-snug sm:leading-relaxed">
                  {chapterDesc}
                </p>

                {activeStation?.chapter.lessons &&
                  activeStation.chapter.lessons.length > 0 && (
                    <div className="hidden sm:flex flex-wrap items-center gap-1.5 pt-1">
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
                aria-label="Jump to constellation pillar"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 pt-0.5 sm:pt-0"
              >
                {stations.map((station, idx) => {
                  const isActive = idx === activeIndex;
                  const num = String(idx + 1).padStart(2, "0");
                  return (
                    <button
                      key={station.chapter.id}
                      type="button"
                      onClick={() => onSelectStation(idx)}
                      aria-label={`Jump to pillar ${num}: ${station.chapter.title}`}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "h-7 sm:h-8 min-w-8 sm:min-w-9 px-2 sm:px-2.5 rounded-full font-mono text-[11px] sm:text-xs font-semibold tabular-nums transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4F25E]",
                        isActive
                          ? "bg-[#C4F25E] text-[#07100F] shadow-[0_0_12px_rgba(196,242,94,0.4)]"
                          : "border border-[#EDE6D6]/20 bg-[#07100F]/75 text-[#EDE6D6]/75 hover:border-[#C4F25E]/55 hover:text-[#EDE6D6]",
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
