import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import { getCachedAdminSession } from "./require-admin";
import { getImageUrl } from "@/lib/get-image-url";

export type AdminLesson = NonNullable<
  Awaited<ReturnType<typeof fetchLessonWithVideo>>
>;

async function fetchLessonWithVideo(id: string) {
  "use cache";
  cacheTag(`lesson:${id}`);
  cacheLife("minutes");

  const lesson = await prisma.lesson.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      thumbnailKey: true,
      videoKey: true,
      position: true,
      chapterId: true,
      chapter: {
        select: {
          id: true,
          title: true,
          courseId: true,
          course: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      },
    },
  });

  if (!lesson) return null;

  const videoUrl = await getImageUrl(lesson.videoKey);

  return {
    ...lesson,
    videoUrl,
  };
}

export async function adminGetLesson(id: string) {
  const session = await getCachedAdminSession();
  if (!session) return null;

  return fetchLessonWithVideo(id);
}