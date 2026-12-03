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
    <Card className="group overflow-hidden flex flex-col h-full border hover:shadow-lg transition-all duration-200 hover:border-primary/40">
      <div className="relative aspect-video overflow-hidden bg-muted">
        <Image
          src={course.imageUrl || "/placeholder.png"}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-2 left-2">
          <Badge
            variant="secondary"
            className="text-xs font-medium shadow-sm capitalize"
          >
            {course.category}
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-col gap-3 flex-1 pt-4 pb-3">
        <div className="space-y-1.5">
          <h2 className="font-semibold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {course.title}
          </h2>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {course.smallDescription}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {course.duration}h
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="size-3.5" />
            {course.chapters.length}{" "}
            {course.chapters.length === 1 ? "chapter" : "chapters"}
          </span>
        </div>

        <div className="mt-auto pt-2">
          <Progress value={progressPercentage} className="gap-2">
            <ProgressLabel className="text-xs text-muted-foreground font-normal">
              {completedLessons}/{totalLessons} lessons
            </ProgressLabel>
            <ProgressValue className="text-xs font-medium text-foreground">
              {() => `${progressPercentage}%`}
            </ProgressValue>
          </Progress>
        </div>
      </CardContent>

      <CardFooter className="pt-2 pb-4 px-4 border-t">
        <Link
          href={`/dashboard/courses/${course.slug}`}
          prefetch={true}
          className={cn(buttonVariants(), "w-full font-medium")}
        >
          <PlayCircle className="size-4 mr-2" />
          {ctaLabel}
        </Link>
      </CardFooter>
    </Card>
  );
}
