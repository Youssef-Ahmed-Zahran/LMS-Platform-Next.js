"use client";

import { Loader2, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlayerOverlaysProps {
  title?: string;
  poster: string | null;
  isReady: boolean;
  hasStarted: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  isEnded: boolean;
  playerError: string | null;
  controlsVisible: boolean;
  topTitleMaskActive: boolean;
  onTogglePlay: () => void;
}

export function PlayerOverlays({
  title,
  poster,
  isReady,
  hasStarted,
  isPlaying,
  isBuffering,
  isEnded,
  playerError,
  controlsVisible,
  topTitleMaskActive,
  onTogglePlay,
}: PlayerOverlaysProps) {
  return (
    <>
      {!hasStarted && !playerError && (
        <div
          onClick={onTogglePlay}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center cursor-pointer bg-[#071113]"
        >
          {poster && (
            <div
              aria-hidden="true"
              style={{ backgroundImage: `url(${poster})` }}
              className="absolute inset-0 bg-cover bg-center opacity-40 scale-105 blur-[2px]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#071113]/95 via-[#071113]/55 to-[#071113]/75"
          />
          <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              aria-label="Play lesson video"
              className="flex size-16 sm:size-20 items-center justify-center rounded-full bg-[var(--lime)] text-[#0C1B1D] shadow-[0_0_40px_rgba(196,242,94,0.35)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_55px_rgba(196,242,94,0.55)] active:scale-95"
            >
              {!isReady ? (
                <Loader2 className="size-7 sm:size-8 animate-spin" />
              ) : (
                <Play className="size-7 sm:size-8 fill-current translate-x-0.5" />
              )}
            </button>
            {title && (
              <div className="max-w-lg space-y-1">
                <p className="text-sm sm:text-base font-semibold text-white/95 line-clamp-2 drop-shadow">
                  {title}
                </p>
                <p className="text-xs text-white/60">
                  {isReady ? "Click to start lesson" : "Preparing player…"}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {hasStarted && !isPlaying && !isBuffering && !isEnded && !playerError && (
        <div
          onClick={onTogglePlay}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/65 backdrop-blur-[3px] cursor-pointer transition-opacity duration-200"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay();
            }}
            aria-label="Resume video"
            className="flex size-16 items-center justify-center rounded-full bg-[var(--lime)] text-[#0C1B1D] shadow-[0_0_32px_rgba(196,242,94,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <Play className="size-7 fill-current translate-x-0.5" />
          </button>
          <span className="mt-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-xs font-medium text-white/85">
            Paused · Click to resume
          </span>
        </div>
      )}

      {hasStarted && isBuffering && !isEnded && !playerError && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/45">
          <div className="flex size-14 items-center justify-center rounded-full bg-black/70 border border-white/15">
            <Loader2 className="size-7 text-[var(--lime)] animate-spin" />
          </div>
        </div>
      )}

      {isEnded && !playerError && (
        <div
          onClick={onTogglePlay}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#071113]/90 backdrop-blur-sm cursor-pointer px-4 text-center"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay();
            }}
            aria-label="Replay video"
            className="flex size-16 items-center justify-center rounded-full bg-[var(--lime)] text-[#0C1B1D] shadow-[0_0_32px_rgba(196,242,94,0.35)] transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <RotateCcw className="size-7" />
          </button>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-white">Lesson Finished</p>
            <p className="text-xs text-white/65">Click to replay</p>
          </div>
        </div>
      )}

      {playerError && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-[#071113] px-6 text-center text-white">
          <p className="text-sm font-medium text-red-400">{playerError}</p>
        </div>
      )}

      {title && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/95 via-black/75 to-transparent px-4 pt-3 pb-8 transition-opacity duration-300",
            controlsVisible || topTitleMaskActive ? "opacity-100" : "opacity-0",
          )}
        >
          <p className="truncate text-xs sm:text-sm font-medium text-white/90">
            {title}
          </p>
        </div>
      )}
    </>
  );
}
