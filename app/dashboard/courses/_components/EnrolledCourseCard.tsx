"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";
import type { EnrolledCourse } from "@/app/data/user/get-enrolled-courses";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { cn } from "@/lib/utils";

interface EnrolledCourseCardProps {
  course: EnrolledCourse;
  priority?: boolean;
}

export function EnrolledCourseCard({
  course,
  priority = false,
}: EnrolledCourseCardProps) {
  const { totalLessons, completedLessons, progressPercentage } =
    useCourseProgress(course);

  const ctaLabel =
    progressPercentage === 100
      ? "Review Course"
      : completedLessons > 0
        ? "Continue Learning"
        : "Start Course";

  return (
    <SpatialTiltCard maxTilt={5} className="h-full rounded-2xl">
      <Card className="group overflow-hidden flex flex-col h-full rounded-2xl border border-border/80 bg-card/90 backdrop-blur-sm shadow-sm hover:shadow-xl transition-all duration-300 hover:border-primary/45">
        <div className="relative aspect-video overflow-hidden bg-muted">
          <Image
            src={course.imageUrl || "/placeholder.png"}
            alt={course.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute top-3 left-3">
            <Badge
              variant="secondary"
              className="rounded-lg bg-background/85 backdrop-blur-md text-foreground border border-white/15 text-[11px] font-semibold shadow-sm capitalize"
            >
              {course.category}
            </Badge>
          </div>
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center rounded-lg bg-background/85 backdrop-blur-md px-2.5 py-1 font-mono text-[11px] font-bold text-primary shadow-sm">
              {progressPercentage}%
            </span>
          </div>
        </div>

        <CardContent className="flex flex-col gap-3 flex-1 pt-5 pb-3 px-5">
          <div className="space-y-1.5">
            <h2 className="font-display font-semibold text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {course.title}
            </h2>
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {course.smallDescription}
            </p>
          </div>

          <div className="flex items-center gap-3.5 text-xs text-muted-foreground font-mono">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-primary/80" />
              {course.duration}h
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="size-3.5 text-primary/80" />
              {course.chapters.length}{" "}
              {course.chapters.length === 1 ? "ch" : "chs"}
            </span>
          </div>

          <div className="mt-auto pt-2">
            <Progress value={progressPercentage} className="gap-2">
              <ProgressLabel className="text-xs text-muted-foreground font-normal">
                {completedLessons}/{totalLessons} lessons
              </ProgressLabel>
              <ProgressValue className="text-xs font-mono font-semibold text-foreground">
                {() => `${progressPercentage}%`}
              </ProgressValue>
            </Progress>
          </div>
        </CardContent>

        <CardFooter className="pt-3 pb-4 px-5 border-t border-border/60 bg-muted/25">
          <Link
            href={`/dashboard/courses/${course.slug}`}
            prefetch={true}
            className={cn(
              buttonVariants(),
              "w-full rounded-xl font-semibold shadow-sm shadow-primary/20",
            )}
          >
            <PlayCircle className="size-4 mr-2" />
            {ctaLabel}
          </Link>
        </CardFooter>
      </Card>
    </SpatialTiltCard>
  );
}
