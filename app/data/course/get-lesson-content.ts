import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getImageUrl } from "@/lib/get-image-url";
import { getCachedUser } from "@/app/data/user/require-user";
import { checkIfCourseBought } from "@/app/data/user/user-is-enrolled";

export type LessonContentData = {
  id: string;
  title: string;
  description: string | null;
  position: number;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  chapter: {
    id: string;
    title: string;
    position: number;
    course: {
      id: string;
      title: string;
      slug: string;
    };
  };
  isCompleted: boolean;
  isLastLessonInChapter: boolean;
  isLastLessonInCourse: boolean;
  prevLessonId: string | null;
  nextLessonId: string | null;
};

type LessonFetchResult =
  | { status: "not_found" }
  | { status: "not_enrolled"; slug: string }
  | { status: "locked"; slug: string }
  | { status: "ok"; lesson: LessonContentData };

async function fetchLessonContent(
  lessonId: string,
  userId: string
): Promise<LessonFetchResult> {
  "use cache";
  cacheTag(`lesson-content:${userId}:${lessonId}`);
  cacheTag(`lesson:${lessonId}`);
  cacheLife("minutes");

  const lesson = await prisma.lesson.findUnique({
    where: {
      id: lessonId,
    },
    select: {
      id: true,
      title: true,
      description: true,
      thumbnailKey: true,
      videoKey: true,
      position: true,
      chapter: {
        select: {
          id: true,
          title: true,
          position: true,
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              status: true,
            },
          },
        },
      },
      lessonProgress: {
        where: {
          userId,
        },
        select: {
          completed: true,
        },
      },
    },
  });

  if (!lesson || lesson.chapter.course.status !== "PUBLISHED") {
    return { status: "not_found" };
  }

  const courseSlug = lesson.chapter.course.slug;
  const isEnrolled = await checkIfCourseBought(
    userId,
    lesson.chapter.course.id
  );

  if (!isEnrolled) {
    return { status: "not_enrolled", slug: courseSlug };
  }

  // Enforce sequential lesson unlocking on the server
  const chapters = await prisma.chapter.findMany({
    where: {
      courseId: lesson.chapter.course.id,
    },
    orderBy: { position: "asc" },
    select: {
      id: true,
      lessons: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          lessonProgress: {
            where: {
              userId,
            },
            select: {
              completed: true,
            },
          },
        },
      },
    },
  });

  const flatLessons = chapters.flatMap((chapter) =>
    chapter.lessons.map((item) => ({
      id: item.id,
      chapterId: chapter.id,
      completed: item.lessonProgress.some((p) => p.completed),
    }))
  );

  const currentIndex = flatLessons.findIndex((item) => item.id === lesson.id);
  if (currentIndex === -1) {
    return { status: "not_found" };
  }

  const allPreviousCompleted = flatLessons
    .slice(0, currentIndex)
    .every((item) => item.completed);

  if (!allPreviousCompleted) {
    return { status: "locked", slug: courseSlug };
  }

  const currentChapter = chapters.find((c) => c.id === lesson.chapter.id);
  const lastLessonInChapter =
    currentChapter?.lessons[currentChapter.lessons.length - 1];

  const [videoUrl, thumbnailUrl] = await Promise.all([
    lesson.videoKey ? getImageUrl(lesson.videoKey) : null,
    lesson.thumbnailKey ? getImageUrl(lesson.thumbnailKey) : null,
  ]);

  return {
    status: "ok",
    lesson: {
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      position: lesson.position,
      videoUrl,
      thumbnailUrl,
      chapter: {
        id: lesson.chapter.id,
        title: lesson.chapter.title,
        position: lesson.chapter.position,
        course: {
          id: lesson.chapter.course.id,
          title: lesson.chapter.course.title,
          slug: courseSlug,
        },
      },
      isCompleted: lesson.lessonProgress.some((p) => p.completed),
      isLastLessonInChapter: lastLessonInChapter?.id === lesson.id,
      isLastLessonInCourse: currentIndex === flatLessons.length - 1,
      prevLessonId: currentIndex > 0 ? flatLessons[currentIndex - 1].id : null,
      nextLessonId:
        currentIndex < flatLessons.length - 1
          ? flatLessons[currentIndex + 1].id
          : null,
    },
  };
}

export async function getLessonContent(
  lessonId: string
): Promise<LessonContentData> {
  const user = await getCachedUser();
  const result = await fetchLessonContent(lessonId, user.id);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "not_enrolled") {
    redirect(`/courses/${result.slug}`);
  }

  if (result.status === "locked") {
    redirect(`/dashboard/courses/${result.slug}`);
  }

  return result.lesson;
}
