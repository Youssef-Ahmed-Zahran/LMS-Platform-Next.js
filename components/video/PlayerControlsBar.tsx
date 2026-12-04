"use client";

import { useRef, useState } from "react";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatVideoTime } from "./youtube-api";

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

interface PlayerControlsBarProps {
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  maxWatchedTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  isSpeedOpen: boolean;
  isFullscreen: boolean;
  restrictForwardSeek: boolean;
  onTogglePlay: () => void;
  onSeek: (targetSeconds: number) => void;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleSpeedMenu: () => void;
  onRateChange: (rate: number) => void;
  onToggleFullscreen: () => void;
}

export function PlayerControlsBar({
  visible,
  isPlaying,
  currentTime,
  maxWatchedTime,
  duration,
  volume,
  isMuted,
  playbackRate,
  isSpeedOpen,
  isFullscreen,
  restrictForwardSeek,
  onTogglePlay,
  onSeek,
  onToggleMute,
  onVolumeChange,
  onToggleSpeedMenu,
  onRateChange,
  onToggleFullscreen,
}: PlayerControlsBarProps) {
  const seekBarRef = useRef<HTMLDivElement | null>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = useState<number>(0);

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const maxWatchedPct =
    duration > 0 ? Math.min(100, (maxWatchedTime / duration) * 100) : 0;

  const handleSeekPointer = (clientX: number, commit: boolean) => {
    const bar = seekBarRef.current;
    if (!bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const target = pct * duration;
    setHoverPercent(pct * 100);
    setHoverTime(target);
    if (commit) onSeek(target);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-3 sm:px-4 pt-8 pb-3 transition-opacity duration-300",
        visible ? "opacity-100" : "opacity-0 pointer-events-none",
      )}
    >
      <div
        ref={seekBarRef}
        onClick={(e) => handleSeekPointer(e.clientX, true)}
        onMouseMove={(e) => handleSeekPointer(e.clientX, false)}
        onMouseLeave={() => setHoverTime(null)}
        className="group/seek relative mb-2.5 flex h-4 w-full cursor-pointer items-center"
      >
        {hoverTime !== null && duration > 0 && (
          <div
            style={{ left: `${hoverPercent}%` }}
            className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded bg-black/90 px-1.5 py-0.5 font-mono text-[10px] text-white border border-white/15 shadow"
          >
            {formatVideoTime(hoverTime)}
          </div>
        )}

        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20 transition-all group-hover/seek:h-2">
          {restrictForwardSeek && maxWatchedPct > 0 && (
            <div
              style={{ width: `${maxWatchedPct}%` }}
              className="absolute inset-y-0 left-0 bg-white/30"
            />
          )}
          <div
            style={{ width: `${progressPct}%` }}
            className="absolute inset-y-0 left-0 rounded-full bg-[var(--lime)]"
          />
        </div>

        <div
          style={{ left: `${progressPct}%` }}
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-[var(--lime)] shadow ring-2 ring-black/60 opacity-0 transition-opacity group-hover/seek:opacity-100"
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-white">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex size-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors"
          >
            {isPlaying ? (
              <Pause className="size-4 fill-current" />
            ) : (
              <Play className="size-4 fill-current translate-x-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSeek(currentTime - 10)}
            aria-label="Rewind 10 seconds"
            title="Rewind 10s"
            className="flex size-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors"
          >
            <RotateCcw className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => onSeek(currentTime + 10)}
            aria-label="Forward 10 seconds"
            title="Forward 10s"
            className="flex size-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors"
          >
            <RotateCw className="size-4" />
          </button>

          <div className="group/vol flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="flex size-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="size-4" />
              ) : (
                <Volume2 className="size-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="hidden sm:block w-0 opacity-0 group-hover/vol:w-16 group-hover/vol:opacity-100 focus:w-16 focus:opacity-100 transition-all duration-200 accent-[var(--lime)] cursor-pointer h-1"
            />
          </div>

          <span className="ml-1 font-mono text-[11px] sm:text-xs text-white/80 tabular-nums">
            {formatVideoTime(currentTime)}{" "}
            <span className="text-white/45">/ {formatVideoTime(duration)}</span>
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={onToggleSpeedMenu}
              aria-label="Playback speed"
              className="flex h-7 items-center rounded-md border border-white/15 bg-white/10 px-2 font-mono text-[11px] font-medium hover:bg-white/20 transition-colors"
            >
              {playbackRate}x
            </button>
            {isSpeedOpen && (
              <div className="absolute right-0 bottom-9 z-40 flex flex-col rounded-lg border border-white/15 bg-[#0C1B1D]/95 p-1 shadow-xl backdrop-blur-md">
                {PLAYBACK_RATES.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onRateChange(rate)}
                    className={cn(
                      "rounded px-3 py-1 text-left font-mono text-xs transition-colors",
                      playbackRate === rate
                        ? "bg-[var(--lime)] text-[#0C1B1D] font-semibold"
                        : "text-white/85 hover:bg-white/10",
                    )}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="flex size-8 items-center justify-center rounded-lg hover:bg-white/15 transition-colors"
          >
            {isFullscreen ? (
              <Minimize className="size-4" />
            ) : (
              <Maximize className="size-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
