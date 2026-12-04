"use client";

import { useEffect, useRef } from "react";
import type { YTPlayer } from "@/types";
import { loadYouTubeIframeApi } from "./youtube-api";

interface UseYouTubePlayerOptions {
  enabled: boolean;
  youtubeId: string | null;
  maxWatchedTimeRef: React.MutableRefObject<number>;
  playbackRateRef: React.MutableRefObject<number>;
  restrictForwardSeekRef: React.MutableRefObject<boolean>;
  onReady: (duration: number) => void;
  onPlay: (duration: number) => void;
  onPause: () => void;
  onBuffering: () => void;
  onEnded: (duration: number) => void;
  onProgress: (time: number, duration: number) => void;
  onForwardSeekBlocked: () => void;
  onError: (message: string) => void;
}

export function useYouTubePlayer({
  enabled,
  youtubeId,
  maxWatchedTimeRef,
  playbackRateRef,
  restrictForwardSeekRef,
  onReady,
  onPlay,
  onPause,
  onBuffering,
  onEnded,
  onProgress,
  onForwardSeekBlocked,
  onError,
}: UseYouTubePlayerOptions) {
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);

  const callbacksRef = useRef({
    onReady,
    onPlay,
    onPause,
    onBuffering,
    onEnded,
    onProgress,
    onForwardSeekBlocked,
    onError,
  });

  useEffect(() => {
    callbacksRef.current = {
      onReady,
      onPlay,
      onPause,
      onBuffering,
      onEnded,
      onProgress,
      onForwardSeekBlocked,
      onError,
    };
  });

  useEffect(() => {
    if (!enabled || !youtubeId) return;

    let cancelled = false;
    let pollId: number | null = null;
    maxWatchedTimeRef.current = 0;

    loadYouTubeIframeApi()
      .then(() => {
        if (cancelled || !ytHostRef.current || !window.YT?.Player) return;
        const mountEl = document.createElement("div");
        mountEl.className = "size-full";
        ytHostRef.current.innerHTML = "";
        ytHostRef.current.appendChild(mountEl);

        const player = new window.YT.Player(mountEl, {
          host: "https://www.youtube-nocookie.com",
          videoId: youtubeId,
          width: "100%",
          height: "100%",
          playerVars: {
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: ({ target }) => {
              if (cancelled) return;
              ytPlayerRef.current = target;
              let dur = 0;
              try {
                const iframe = target.getIframe();
                iframe.className = "size-full pointer-events-none select-none";
                iframe.setAttribute("tabindex", "-1");
                const rawDur = target.getDuration();
                if (Number.isFinite(rawDur) && rawDur > 0) dur = rawDur;
              } catch {
                // ignore
              }
              callbacksRef.current.onReady(dur);
            },
            onStateChange: ({ data, target }) => {
              if (cancelled || !window.YT) return;
              const PS = window.YT.PlayerState;
              const rawDur = target.getDuration();
              const dur = Number.isFinite(rawDur) && rawDur > 0 ? rawDur : 0;

              if (data === PS.PLAYING) {
                callbacksRef.current.onPlay(dur);
              } else if (data === PS.PAUSED) {
                callbacksRef.current.onPause();
              } else if (data === PS.BUFFERING) {
                callbacksRef.current.onBuffering();
              } else if (data === PS.ENDED) {
                callbacksRef.current.onEnded(dur);
              }
            },
            onError: () => {
              if (!cancelled) {
                callbacksRef.current.onError(
                  "Unable to load this video right now.",
                );
              }
            },
          },
        });

        ytPlayerRef.current = player;

        pollId = window.setInterval(() => {
          const yt = ytPlayerRef.current;
          if (!yt || !window.YT) return;
          try {
            const rawDur = yt.getDuration();
            const dur = Number.isFinite(rawDur) && rawDur > 0 ? rawDur : 0;
            const t = yt.getCurrentTime();
            if (!Number.isFinite(t)) return;

            if (
              restrictForwardSeekRef.current &&
              yt.getPlayerState() === window.YT.PlayerState.PLAYING &&
              t > maxWatchedTimeRef.current + 1.5 * playbackRateRef.current
            ) {
              yt.seekTo(maxWatchedTimeRef.current, true);
              callbacksRef.current.onProgress(maxWatchedTimeRef.current, dur);
              callbacksRef.current.onForwardSeekBlocked();
              return;
            }
            callbacksRef.current.onProgress(t, dur);
          } catch {
            // ignore transient getter calls
          }
        }, 250);
      })
      .catch((err) => {
        if (!cancelled) {
          callbacksRef.current.onError(
            err instanceof Error ? err.message : "Failed to initialize player.",
          );
        }
      });

    const hostNode = ytHostRef.current;
    return () => {
      cancelled = true;
      if (pollId !== null) window.clearInterval(pollId);
      try {
        ytPlayerRef.current?.pauseVideo();
        ytPlayerRef.current?.destroy();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
      if (hostNode) hostNode.innerHTML = "";
    };
  }, [enabled, maxWatchedTimeRef, playbackRateRef, restrictForwardSeekRef, youtubeId]);

  return { ytHostRef, ytPlayerRef };
}
