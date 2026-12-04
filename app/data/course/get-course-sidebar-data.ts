import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCachedUser } from "@/app/data/user/require-user";
import { checkIfCourseBought } from "@/app/data/user/user-is-enrolled";

export type CourseSidebarLesson = {
  id: string;
  title: string;
  position: number;
  description: string | null;
  lessonProgress: {
    completed: boolean;
  }[];
};

export type CourseSidebarChapter = {
  id: string;
  title: string;
  position: number;
  lessons: CourseSidebarLesson[];
};

export type CourseSidebarData = {
  id: string;
  title: string;
  slug: string;
  category: string;
  level: string;
  duration: number;
  chapters: CourseSidebarChapter[];
};

type SidebarFetchResult =
  | { status: "not_found" }
  | { status: "not_enrolled" }
  | { status: "ok"; course: CourseSidebarData };

async function fetchCourseSidebarData(
  slug: string,
  userId: string
): Promise<SidebarFetchResult> {
  "use cache";
  cacheTag(`course-sidebar:${userId}:${slug}`);
  cacheTag(`course-sidebar:${slug}`);
  cacheLife("minutes");

  const course = await prisma.course.findUnique({
    where: {
      slug,
      status: "PUBLISHED",
    },
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      level: true,
      duration: true,
      chapters: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              title: true,
              position: true,
              description: true,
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
      },
    },
  });

  if (!course) {
    return { status: "not_found" };
  }

  const isEnrolled = await checkIfCourseBought(userId, course.id);
  if (!isEnrolled) {
    return { status: "not_enrolled" };
  }

  return { status: "ok", course };
}

export async function getCourseSidebarData(
  slug: string
): Promise<CourseSidebarData> {
  const user = await getCachedUser();
  const result = await fetchCourseSidebarData(slug, user.id);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "not_enrolled") {
    redirect(`/courses/${slug}`);
  }

  return result.course;
}
