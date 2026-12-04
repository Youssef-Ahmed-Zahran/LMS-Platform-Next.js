"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
} from "@/lib/video-utils";
import { useYouTubePlayer } from "./use-youtube-player";
import { PlayerOverlays } from "./PlayerOverlays";
import { PlayerControlsBar } from "./PlayerControlsBar";

export interface CustomVideoPlayerProps {
  src: string;
  poster?: string | null;
  title?: string;
  restrictForwardSeek?: boolean;
  onEnded?: () => void;
  onForwardSeekBlocked?: () => void;
  className?: string;
}

export function CustomVideoPlayer({
  src,
  poster,
  title,
  restrictForwardSeek = false,
  onEnded,
  onForwardSeekBlocked,
  className,
}: CustomVideoPlayerProps) {
  const youtubeId = useMemo(() => extractYouTubeVideoId(src), [src]);
  const isYouTube = youtubeId !== null;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const nativeVideoRef = useRef<HTMLVideoElement | null>(null);

  const maxWatchedTimeRef = useRef(0);
  const hideControlsTimerRef = useRef<number | null>(null);
  const playbackRateRef = useRef(1);
  const onEndedRef = useRef(onEnded);
  const onForwardSeekBlockedRef = useRef(onForwardSeekBlocked);
  const restrictForwardSeekRef = useRef(restrictForwardSeek);

  const [isReady, setIsReady] = useState(!isYouTube);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [maxWatchedTime, setMaxWatchedTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isSpeedOpen, setIsSpeedOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playerError, setPlayerError] = useState<string | null>(null);

  useEffect(() => {
    onEndedRef.current = onEnded;
    onForwardSeekBlockedRef.current = onForwardSeekBlocked;
    restrictForwardSeekRef.current = restrictForwardSeek;
    playbackRateRef.current = playbackRate;
  }, [onEnded, onForwardSeekBlocked, restrictForwardSeek, playbackRate]);

  const effectivePoster = useMemo(() => {
    if (poster) return poster;
    return youtubeId ? getYouTubeThumbnailUrl(youtubeId) : null;
  }, [poster, youtubeId]);

  const recordWatchedProgress = useCallback((time: number) => {
    if (time > maxWatchedTimeRef.current) {
      const withinNormalStep =
        !restrictForwardSeekRef.current ||
        time - maxWatchedTimeRef.current <= 2 * playbackRateRef.current;
      if (withinNormalStep) {
        maxWatchedTimeRef.current = time;
        setMaxWatchedTime(time);
      }
    }
    setCurrentTime(time);
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
    }
    setShowControls(true);
    hideControlsTimerRef.current = window.setTimeout(() => {
      setShowControls(false);
      setIsSpeedOpen(false);
    }, 2600);
  }, []);

  useEffect(() => {
    const onFsChange = () =>
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      if (hideControlsTimerRef.current) {
        window.clearTimeout(hideControlsTimerRef.current);
      }
    };
  }, []);

  const { ytHostRef, ytPlayerRef } = useYouTubePlayer({
    enabled: isYouTube,
    youtubeId,
    maxWatchedTimeRef,
    playbackRateRef,
    restrictForwardSeekRef,
    onReady: (dur) => {
      if (dur > 0) setDuration(dur);
      setIsReady(true);
    },
    onPlay: (dur) => {
      setHasStarted(true);
      setIsPlaying(true);
      setIsBuffering(false);
      setIsEnded(false);
      if (dur > 0) setDuration(dur);
    },
    onPause: () => {
      setIsPlaying(false);
      setIsBuffering(false);
      setShowControls(true);
    },
    onBuffering: () => setIsBuffering(true),
    onEnded: (dur) => {
      setIsPlaying(false);
      setIsBuffering(false);
      setIsEnded(true);
      setShowControls(true);
      if (dur > 0) {
        maxWatchedTimeRef.current = dur;
        setMaxWatchedTime(dur);
        setCurrentTime(dur);
      }
      onEndedRef.current?.();
    },
    onProgress: (time, dur) => {
      if (dur > 0) setDuration(dur);
      recordWatchedProgress(time);
    },
    onForwardSeekBlocked: () => onForwardSeekBlockedRef.current?.(),
    onError: (msg) => {
      setIsBuffering(false);
      setIsPlaying(false);
      setPlayerError(msg);
    },
  });

  useEffect(() => {
    if (isYouTube) return;
    const video = nativeVideoRef.current;
    maxWatchedTimeRef.current = 0;
    return () => {
      if (video && !video.paused) video.pause();
    };
  }, [isYouTube, src]);

  const togglePlay = useCallback(() => {
    if (playerError) return;
    scheduleHideControls();

    if (isYouTube) {
      const yt = ytPlayerRef.current;
      if (!yt || !isReady) return;
      if (isEnded) {
        yt.seekTo(0, true);
        yt.playVideo();
        setIsEnded(false);
        setHasStarted(true);
        setIsBuffering(true);
      } else if (isPlaying) {
        yt.pauseVideo();
      } else {
        setHasStarted(true);
        setIsBuffering(true);
        yt.playVideo();
      }
      return;
    }

    const video = nativeVideoRef.current;
    if (!video) return;
    if (isEnded) {
      video.currentTime = 0;
      setIsEnded(false);
    }
    if (video.paused) {
      setHasStarted(true);
      void video.play();
    } else {
      video.pause();
    }
  }, [
    isEnded,
    isPlaying,
    isReady,
    isYouTube,
    playerError,
    scheduleHideControls,
    ytPlayerRef,
  ]);

  const seekToTime = useCallback(
    (targetSeconds: number) => {
      const clamped = Math.max(0, Math.min(duration || targetSeconds, targetSeconds));
      const blocked =
        restrictForwardSeekRef.current && clamped > maxWatchedTimeRef.current + 1.5;
      const nextTime = blocked ? maxWatchedTimeRef.current : clamped;

      if (isYouTube) {
        ytPlayerRef.current?.seekTo(nextTime, true);
      } else if (nativeVideoRef.current) {
        nativeVideoRef.current.currentTime = nextTime;
      }
      setCurrentTime(nextTime);

      if (blocked) {
        onForwardSeekBlockedRef.current?.();
        return;
      }
      if (isEnded && nextTime < (duration || 0) - 0.5) setIsEnded(false);
      scheduleHideControls();
    },
    [duration, isEnded, isYouTube, scheduleHideControls, ytPlayerRef],
  );

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      const muted = clamped === 0;
      setVolume(clamped);
      setIsMuted(muted);

      if (isYouTube) {
        const yt = ytPlayerRef.current;
        if (!yt) return;
        if (muted) yt.mute();
        else {
          yt.unMute();
          yt.setVolume(Math.round(clamped * 100));
        }
        return;
      }
      if (nativeVideoRef.current) {
        nativeVideoRef.current.volume = clamped;
        nativeVideoRef.current.muted = muted;
      }
    },
    [isYouTube, ytPlayerRef],
  );

  const toggleMute = useCallback(() => {
    if (isMuted || volume === 0) {
      handleVolumeChange(volume > 0 ? volume : 0.8);
    } else {
      setIsMuted(true);
      if (isYouTube) ytPlayerRef.current?.mute();
      else if (nativeVideoRef.current) nativeVideoRef.current.muted = true;
    }
  }, [handleVolumeChange, isMuted, isYouTube, volume, ytPlayerRef]);

  const handleRateChange = useCallback(
    (rate: number) => {
      setPlaybackRate(rate);
      setIsSpeedOpen(false);
      if (isYouTube) ytPlayerRef.current?.setPlaybackRate(rate);
      else if (nativeVideoRef.current) nativeVideoRef.current.playbackRate = rate;
      scheduleHideControls();
    },
    [isYouTube, scheduleHideControls, ytPlayerRef],
  );

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement) return;
    const key = e.key.toLowerCase();
    if (e.key === " " || key === "k") {
      e.preventDefault();
      togglePlay();
    } else if (key === "m") {
      e.preventDefault();
      toggleMute();
    } else if (key === "f") {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekToTime(currentTime - 5);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekToTime(currentTime + 5);
    }
  };

  const controlsVisible = !hasStarted || !isPlaying || showControls || isSpeedOpen;
  const topTitleMaskActive = isYouTube && isPlaying && currentTime < 4;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => {
        if (isPlaying && !isSpeedOpen) setShowControls(false);
      }}
      className={cn(
        "relative aspect-video w-full overflow-hidden bg-[#060E10] select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]",
        className,
      )}
    >
      {isYouTube ? (
        <div
          ref={ytHostRef}
          className="absolute inset-0 size-full pointer-events-none select-none"
        />
      ) : (
        <video
          ref={nativeVideoRef}
          src={src}
          poster={poster ?? undefined}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) setDuration(dur);
            setIsReady(true);
          }}
          onPlay={() => {
            setHasStarted(true);
            setIsPlaying(true);
            setIsBuffering(false);
            setIsEnded(false);
          }}
          onPause={() => {
            setIsPlaying(false);
            setShowControls(true);
          }}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onTimeUpdate={(e) => recordWatchedProgress(e.currentTarget.currentTime)}
          onSeeking={(e) => {
            const video = e.currentTarget;
            if (
              restrictForwardSeekRef.current &&
              video.currentTime > maxWatchedTimeRef.current + 1.5
            ) {
              video.currentTime = maxWatchedTimeRef.current;
              setCurrentTime(maxWatchedTimeRef.current);
              onForwardSeekBlockedRef.current?.();
            }
          }}
          onEnded={() => {
            setIsPlaying(false);
            setIsEnded(true);
            setShowControls(true);
            if (duration > 0) {
              maxWatchedTimeRef.current = duration;
              setMaxWatchedTime(duration);
            }
            onEndedRef.current?.();
          }}
          onError={() => setPlayerError("Unable to load this video right now.")}
          className="absolute inset-0 size-full object-contain pointer-events-none"
        />
      )}

      <div
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      <PlayerOverlays
        title={title}
        poster={effectivePoster}
        isReady={isReady}
        hasStarted={hasStarted}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        isEnded={isEnded}
        playerError={playerError}
        controlsVisible={controlsVisible}
        topTitleMaskActive={topTitleMaskActive}
        onTogglePlay={togglePlay}
      />

      <PlayerControlsBar
        visible={controlsVisible && hasStarted}
        isPlaying={isPlaying}
        currentTime={currentTime}
        maxWatchedTime={maxWatchedTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        playbackRate={playbackRate}
        isSpeedOpen={isSpeedOpen}
        isFullscreen={isFullscreen}
        restrictForwardSeek={restrictForwardSeek}
        onTogglePlay={togglePlay}
        onSeek={seekToTime}
        onToggleMute={toggleMute}
        onVolumeChange={handleVolumeChange}
        onToggleSpeedMenu={() => setIsSpeedOpen((prev) => !prev)}
        onRateChange={handleRateChange}
        onToggleFullscreen={toggleFullscreen}
      />
    </div>
  );
}
