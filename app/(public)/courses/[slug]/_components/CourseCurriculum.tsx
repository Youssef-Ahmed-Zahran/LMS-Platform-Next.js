"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, Lock, PlayCircle } from "lucide-react";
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
          className="rounded-lg border bg-card"
        >
          <CollapsibleTrigger className="flex w-full items-center justify-between p-4 text-left font-medium hover:bg-muted/50 transition-colors rounded-lg group">
            <div className="flex items-center gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {chapterIndex + 1}
              </span>
              <span className="text-sm md:text-base font-semibold">
                {chapter.title}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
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
                      <PlayCircle className="size-4 shrink-0 text-muted-foreground" />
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
