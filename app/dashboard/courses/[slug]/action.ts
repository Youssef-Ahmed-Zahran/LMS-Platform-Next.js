"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/app/data/user/require-user";
import { checkIfCourseBought } from "@/app/data/user/user-is-enrolled";
import { tryCatch } from "@/hooks/try-catch";
import arcjet, { request, slidingWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import type { ApiResponse } from "@/types";

const markLessonArcjet = arcjet.withRule(
  slidingWindow({ mode: "LIVE", interval: "1m", max: 30 })
);

const MarkLessonSchema = z.object({
  lessonId: z.string().min(1, "Lesson ID is required."),
  courseSlug: z.string().min(1, "Course slug is required."),
});

export type MarkLessonCompleteResult = {
  chapterCompleted: boolean;
  courseCompleted: boolean;
  nextLessonId: string | null;
};

export async function markLessonCompleteAction(
  lessonId: string,
  courseSlug: string
): Promise<ApiResponse<MarkLessonCompleteResult>> {
  const user = await requireUser();

  const req = await request();
  const decision = await markLessonArcjet.protect(req, {
    fingerprint: user.id,
  });

  if (decision.isDenied()) {
    return {
      status: "error",
      message: decision.reason.isRateLimit()
        ? "Too many requests. Please slow down."
        : "Request denied.",
    };
  }

  const parsed = MarkLessonSchema.safeParse({ lessonId, courseSlug });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid input.",
    };
  }

  const { data: lesson, error: lessonError } = await tryCatch(
    prisma.lesson.findUnique({
      where: { id: parsed.data.lessonId },
      select: {
        id: true,
        chapterId: true,
        chapter: {
          select: {
            id: true,
            courseId: true,
            course: {
              select: {
                id: true,
                slug: true,
                status: true,
              },
            },
          },
        },
      },
    })
  );

  if (
    lessonError ||
    !lesson ||
    lesson.chapter.course.status !== "PUBLISHED" ||
    lesson.chapter.course.slug !== parsed.data.courseSlug
  ) {
    return { status: "error", message: "Lesson not found." };
  }

  const isEnrolled = await checkIfCourseBought(
    user.id,
    lesson.chapter.course.id
  );
  if (!isEnrolled) {
    return {
      status: "error",
      message: "You must be enrolled in this course to track progress.",
    };
  }

  // Enforce sequential lesson completion on the server
  const { data: chapters, error: chaptersError } = await tryCatch(
    prisma.chapter.findMany({
      where: { courseId: lesson.chapter.course.id },
      orderBy: { position: "asc" },
      select: {
        id: true,
        lessons: {
          orderBy: { position: "asc" },
          select: {
            id: true,
            lessonProgress: {
              where: { userId: user.id },
              select: { completed: true },
            },
          },
        },
      },
    })
  );

  if (chaptersError || !chapters) {
    return { status: "error", message: "Failed to verify course structure." };
  }

  const flatLessons = chapters.flatMap((ch) =>
    ch.lessons.map((l) => ({
      id: l.id,
      chapterId: ch.id,
      completed: l.lessonProgress.some((p) => p.completed),
    }))
  );

  const currentIndex = flatLessons.findIndex((l) => l.id === lesson.id);
  if (currentIndex === -1) {
    return { status: "error", message: "Lesson not found in course." };
  }

  const allPreviousCompleted = flatLessons
    .slice(0, currentIndex)
    .every((l) => l.completed);

  if (!allPreviousCompleted) {
    return {
      status: "error",
      message: "Complete the previous lesson before marking this one complete.",
    };
  }

  const { error: upsertError } = await tryCatch(
    prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId: lesson.id,
        },
      },
      update: {
        completed: true,
      },
      create: {
        userId: user.id,
        lessonId: lesson.id,
        completed: true,
      },
    })
  );

  if (upsertError) {
    return { status: "error", message: "Failed to save lesson progress." };
  }

  // Determine if this completion finished the chapter or entire course
  const updatedLessons = flatLessons.map((l) =>
    l.id === lesson.id ? { ...l, completed: true } : l
  );

  const chapterCompleted = updatedLessons
    .filter((l) => l.chapterId === lesson.chapterId)
    .every((l) => l.completed);

  const courseCompleted = updatedLessons.every((l) => l.completed);

  const nextLessonId =
    currentIndex < updatedLessons.length - 1
      ? updatedLessons[currentIndex + 1].id
      : null;

  updateTag(`enrolled-courses:${user.id}`);
  updateTag(`course-sidebar:${user.id}:${parsed.data.courseSlug}`);
  updateTag(`lesson-content:${user.id}:${lesson.id}`);
  if (nextLessonId) {
    updateTag(`lesson-content:${user.id}:${nextLessonId}`);
  }

  revalidatePath(`/dashboard/courses/${parsed.data.courseSlug}`, "layout");
  revalidatePath("/dashboard/courses");

  return {
    status: "success",
    message: courseCompleted
      ? "Course completed! Congratulations!"
      : chapterCompleted
        ? "Chapter completed! Keep up the great work!"
        : "Lesson marked as complete!",
    data: {
      chapterCompleted,
      courseCompleted,
      nextLessonId,
    },
  };
}
