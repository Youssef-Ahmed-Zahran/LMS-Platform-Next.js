"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, Lock, PlayCircle } from "lucide-react";
import Image from "next/image";
import type { PublicChapter } from "@/app/data/course/get-all-course";

interface CourseCurriculumProps {
  chapters: PublicChapter[];
}

export function CourseCurriculum({ chapters }: CourseCurriculumProps) {
  if (chapters.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          No chapters have been added to this course yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {chapters.map((chapter, chapterIndex) => (
        <Collapsible
          key={chapter.id}
          defaultOpen={chapterIndex === 0}
          className="rounded-2xl border border-border/80 bg-card/85 backdrop-blur-sm card-3d-surface overflow-hidden"
        >
          <CollapsibleTrigger className="flex w-full items-center justify-between p-4 sm:p-5 text-left font-medium hover:bg-accent/40 transition-colors group">
            <div className="flex items-center gap-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/12 border border-primary/20 font-mono text-xs font-bold text-primary">
                {String(chapterIndex + 1).padStart(2, "0")}
              </span>
              <span className="font-display text-sm md:text-base font-semibold">
                {chapter.title}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Badge variant="secondary" className="rounded-lg font-mono text-[11px]">
                {chapter.lessons.length}{" "}
                {chapter.lessons.length === 1 ? "Lesson" : "Lessons"}
              </Badge>
              <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180" />
            </div>
          </CollapsibleTrigger>

          <CollapsibleContent className="overflow-hidden border-t transition-all duration-300 ease-in-out h-(--collapsible-panel-height) data-starting-style:h-0 data-ending-style:h-0 data-starting-style:opacity-0 data-ending-style:opacity-0">
            {chapter.lessons.length === 0 ? (
              <p className="px-4 py-3 text-xs text-muted-foreground">
                No lessons in this chapter yet.
              </p>
            ) : (
              <ul className="divide-y">
                {chapter.lessons.map((lesson, lessonIndex) => (
                  <li
                    key={lesson.id}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {lesson.thumbnailUrl ? (
                        <div className="relative h-8 w-14 shrink-0 overflow-hidden rounded-md border bg-muted">
                          <Image
                            src={lesson.thumbnailUrl}
                            alt={lesson.title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <PlayCircle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="truncate font-medium">
                        {lessonIndex + 1}. {lesson.title}
                      </span>
                    </div>
                    <Lock className="ml-3 size-3.5 shrink-0 text-muted-foreground" />
                  </li>
                ))}
              </ul>
            )}
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
