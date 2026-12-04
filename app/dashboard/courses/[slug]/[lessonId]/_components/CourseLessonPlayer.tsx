"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  VideoOff,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import type { LessonContentData } from "@/app/data/course/get-lesson-content";
import { useConfetti } from "@/hooks/use-confetti";
import { markLessonCompleteAction } from "../../action";
import { useCourseWatch } from "../../_components/CourseWatchProvider";
import { cn } from "@/lib/utils";

interface CourseLessonPlayerProps {
  lesson: LessonContentData;
}

export function CourseLessonPlayer({ lesson }: CourseLessonPlayerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { triggerConfetti } = useConfetti();
  const { isLessonCompleted, markLessonOptimistic, rollbackLessonOptimistic } =
    useCourseWatch();
  const [isPending, startTransition] = useTransition();

  const isCompleted = lesson.isCompleted || isLessonCompleted(lesson.id);
  // If there is no video, allow marking complete right away; otherwise require watching the full video
  const [hasWatchedFullVideo, setHasWatchedFullVideo] = useState(
    isCompleted || !lesson.videoUrl,
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const maxWatchedTimeRef = useRef<number>(0);
  const lastSkipToastAtRef = useRef<number>(0);

  const courseSlug = lesson.chapter.course.slug;

  // Pause video immediately on route change, back navigation, or unmount
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video && !video.paused) {
        video.pause();
      }
    };
  }, [lesson.id, pathname]);

  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video || hasWatchedFullVideo) return;

    if (video.currentTime > maxWatchedTimeRef.current) {
      // Only advance maxWatchedTime if playback progressed normally (within 2s of previous max)
      if (video.currentTime - maxWatchedTimeRef.current <= 2) {
        maxWatchedTimeRef.current = video.currentTime;
      }
    }
  }

  function handleSeeking() {
    const video = videoRef.current;
    if (!video || hasWatchedFullVideo) return;

    // Prevent skipping forward past what the student has already watched
    if (video.currentTime > maxWatchedTimeRef.current + 1.5) {
      video.currentTime = maxWatchedTimeRef.current;
      const now = Date.now();
      if (now - lastSkipToastAtRef.current > 3000) {
        lastSkipToastAtRef.current = now;
        toast.info("Please watch the full lesson without skipping ahead.");
      }
    }
  }

  function handleVideoEnded() {
    setHasWatchedFullVideo(true);
  }

  function handleMarkComplete() {
    if (isCompleted || !hasWatchedFullVideo || isPending) return;

    // Optimistically update lesson completion, sidebar progress, and confetti immediately
    markLessonOptimistic(lesson.id);
    triggerConfetti();

    startTransition(async () => {
      try {
        const res = await markLessonCompleteAction(lesson.id, courseSlug);

        if (res.status === "success") {
          toast.success(res.message);
          router.refresh();
        } else {
          rollbackLessonOptimistic(lesson.id);
          toast.error(res.message);
        }
      } catch {
        rollbackLessonOptimistic(lesson.id);
        toast.error("Failed to save progress. Please try again.");
      }
    });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8 space-y-6">
      {/* Lesson Header */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge
            variant="outline"
            className="rounded-lg bg-primary/8 border-primary/25 text-primary font-mono text-[11px]"
          >
            Chapter {lesson.chapter.position}: {lesson.chapter.title}
          </Badge>
          <span>·</span>
          <span>Lesson {lesson.position}</span>
          {isCompleted && (
            <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 gap-1">
              <CheckCircle2 className="size-3" />
              Completed
            </Badge>
          )}
        </div>

        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight">
          {lesson.title}
        </h1>
      </div>

      {/* Cinema-Framed Video Player */}
      <div className="relative group">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-3xl bg-gradient-to-r from-[var(--accent)]/15 via-transparent to-[#236062]/25 blur-xl opacity-60 transition-opacity duration-500 group-hover:opacity-90"
        />
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/80 bg-black shadow-2xl">
          {lesson.videoUrl ? (
            <video
              ref={videoRef}
              key={lesson.id}
              src={lesson.videoUrl}
              poster={lesson.thumbnailUrl ?? undefined}
              controls
              controlsList="nodownload"
              onTimeUpdate={handleTimeUpdate}
              onSeeking={handleSeeking}
              onEnded={handleVideoEnded}
              className="size-full object-contain"
            />
          ) : lesson.thumbnailUrl ? (
            <div className="relative size-full">
              <Image
                src={lesson.thumbnailUrl}
                alt={lesson.title}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center gap-2 text-white">
                <VideoOff className="size-8 opacity-90" />
                <p className="text-sm font-medium">
                  No video attached to this lesson.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
              <VideoOff className="size-10 opacity-60" />
              <p className="text-sm font-medium">
                No video attached to this lesson.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Completion & Navigation Controls */}
      <div className="glass-surface card-3d-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          {lesson.prevLessonId && (
            <Link
              href={`/dashboard/courses/${courseSlug}/${lesson.prevLessonId}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft className="size-4 mr-1.5" />
              Previous
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isCompleted ? (
            <>
              <div className="inline-flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-4" />
                Lesson Completed
              </div>

              {lesson.nextLessonId ? (
                <Link
                  href={`/dashboard/courses/${courseSlug}/${lesson.nextLessonId}`}
                  className={cn(buttonVariants({ size: "sm" }), "font-medium")}
                >
                  Next Lesson
                  <ArrowRight className="size-4 ml-1.5" />
                </Link>
              ) : (
                <Link
                  href="/dashboard/courses"
                  className={cn(buttonVariants({ size: "sm" }), "font-medium")}
                >
                  Back to My Courses
                </Link>
              )}
            </>
          ) : hasWatchedFullVideo ? (
            <Button
              size="sm"
              onClick={handleMarkComplete}
              disabled={isPending}
              className="font-medium"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Saving Progress…
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4 mr-2" />
                  Mark as Complete
                </>
              )}
            </Button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <Lock className="size-3.5 shrink-0" />
              Watch the full video to unlock &ldquo;Mark as Complete&rdquo;
            </div>
          )}
        </div>
      </div>

      {/* Lesson Description */}
      {lesson.description && (
        <>
          <Separator />
          <section className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">
              About this lesson
            </h2>
            <RenderDescription content={lesson.description} />
          </section>
        </>
      )}
    </div>
  );
}
