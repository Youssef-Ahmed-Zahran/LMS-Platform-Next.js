"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Lock,
  PlayCircle,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { useCourseWatch } from "./CourseWatchProvider";
import { cn } from "@/lib/utils";

interface CourseSidebarProps {
  onNavigate?: () => void;
}

export function CourseSidebar({ onNavigate }: CourseSidebarProps) {
  const { course } = useCourseWatch();
  const pathname = usePathname();
  const { totalLessons, completedLessons, progressPercentage } =
    useCourseProgress(course);

  // Compute sequential unlock status for every lesson in order
  const unlockedLessonIds = useMemo(() => {
    const unlocked = new Set<string>();
    let previousCompleted = true;

    for (const chapter of course.chapters) {
      for (const lesson of chapter.lessons) {
        if (previousCompleted) {
          unlocked.add(lesson.id);
        }
        const isCompleted = lesson.lessonProgress.some((p) => p.completed);
        previousCompleted = previousCompleted && isCompleted;
      }
    }

    return unlocked;
  }, [course.chapters]);

  const activeLessonId = pathname.split("/").pop();

  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {};
      course.chapters.forEach((chapter, index) => {
        const hasActive = chapter.lessons.some((l) => l.id === activeLessonId);
        initial[chapter.id] = hasActive || index === 0;
      });
      return initial;
    }
  );

  const [prevActiveLessonId, setPrevActiveLessonId] = useState(activeLessonId);
  if (activeLessonId !== prevActiveLessonId) {
    setPrevActiveLessonId(activeLessonId);
    const activeChapter = course.chapters.find((c) =>
      c.lessons.some((l) => l.id === activeLessonId)
    );
    if (activeChapter && !openChapters[activeChapter.id]) {
      setOpenChapters((prev) => ({ ...prev, [activeChapter.id]: true }));
    }
  }

  return (
    <aside className="flex h-full flex-col">
      {/* Course Header & Progress */}
      <div className="border-b p-4 space-y-4">
        <Link
          href="/dashboard/courses"
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back to My Courses
        </Link>

        <div className="space-y-1">
          <h2 className="font-semibold text-base leading-snug line-clamp-2">
            {course.title}
          </h2>
          <p className="text-xs text-muted-foreground capitalize">
            {course.category} · {course.level.toLowerCase()}
          </p>
        </div>

        <Progress value={progressPercentage} className="gap-2">
          <ProgressLabel className="text-xs text-muted-foreground font-normal">
            {completedLessons} of {totalLessons} lessons
          </ProgressLabel>
          <ProgressValue className="text-xs font-semibold text-foreground">
            {() => `${progressPercentage}%`}
          </ProgressValue>
        </Progress>
      </div>

      {/* Chapters & Lessons List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {course.chapters.map((chapter, chapterIndex) => {
          const chapterCompletedCount = chapter.lessons.filter((l) =>
            l.lessonProgress.some((p) => p.completed)
          ).length;
          const isChapterCompleted =
            chapter.lessons.length > 0 &&
            chapterCompletedCount === chapter.lessons.length;

          return (
            <Collapsible
              key={chapter.id}
              open={Boolean(openChapters[chapter.id])}
              onOpenChange={(open) =>
                setOpenChapters((prev) => ({ ...prev, [chapter.id]: open }))
              }
              className="rounded-lg border bg-card"
            >
              <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 p-3 text-left hover:bg-muted/50 transition-colors rounded-lg group">
                <div className="flex items-center gap-2.5 min-w-0">
                  {isChapterCompleted ? (
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                  ) : (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                      {chapterIndex + 1}
                    </span>
                  )}
                  <span className="text-xs font-semibold leading-tight truncate">
                    {chapter.title}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    {chapterCompletedCount}/{chapter.lessons.length}
                  </Badge>
                  <ChevronDown className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180" />
                </div>
              </CollapsibleTrigger>

              <CollapsibleContent className="overflow-hidden border-t">
                {chapter.lessons.length === 0 ? (
                  <p className="px-3 py-2.5 text-xs text-muted-foreground">
                    No lessons in this chapter yet.
                  </p>
                ) : (
                  <ul className="divide-y">
                    {chapter.lessons.map((lesson, lessonIndex) => {
                      const isCompleted = lesson.lessonProgress.some(
                        (p) => p.completed
                      );
                      const isUnlocked = unlockedLessonIds.has(lesson.id);
                      const isActive = lesson.id === activeLessonId;

                      if (!isUnlocked) {
                        return (
                          <li key={lesson.id}>
                            <div
                              aria-disabled="true"
                              title="Complete the previous lesson to unlock"
                              className="flex items-center gap-2.5 px-3 py-2.5 text-xs text-muted-foreground/60 cursor-not-allowed select-none bg-muted/20"
                            >
                              <Lock className="size-3.5 shrink-0" />
                              <span className="truncate">
                                {lessonIndex + 1}. {lesson.title}
                              </span>
                            </div>
                          </li>
                        );
                      }

                      return (
                        <li key={lesson.id}>
                          <Link
                            href={`/dashboard/courses/${course.slug}/${lesson.id}`}
                            onClick={onNavigate}
                            className={cn(
                              "flex items-center gap-2.5 px-3 py-2.5 text-xs transition-colors",
                              isActive
                                ? "bg-primary/10 text-primary font-semibold"
                                : "hover:bg-muted/50 text-foreground"
                            )}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
                            ) : (
                              <PlayCircle
                                className={cn(
                                  "size-3.5 shrink-0",
                                  isActive
                                    ? "text-primary"
                                    : "text-muted-foreground"
                                )}
                              />
                            )}
                            <span className="truncate flex-1">
                              {lessonIndex + 1}. {lesson.title}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
    </aside>
  );
}
