import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";
import { getImageUrl } from "@/lib/get-image-url";
import { getCachedUser } from "@/app/data/user/require-user";

export type EnrolledCourse = {
  id: string;
  title: string;
  slug: string;
  smallDescription: string;
  fileKey: string;
  imageUrl: string | null;
  level: string;
  category: string;
  duration: number;
  chapters: {
    id: string;
    title: string;
    position: number;
    lessons: {
      id: string;
      title: string;
      position: number;
      lessonProgress: {
        completed: boolean;
      }[];
    }[];
  }[];
};

async function fetchEnrolledCourses(userId: string): Promise<EnrolledCourse[]> {
  "use cache";
  cacheTag(`enrolled-courses:${userId}`);
  cacheLife("minutes");

  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId,
      status: "ACTIVE",
      course: {
        status: "PUBLISHED",
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          smallDescription: true,
          fileKey: true,
          level: true,
          category: true,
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
      },
    },
  });

  const coursesWithImages = await Promise.all(
    enrollments.map(async ({ course }) => ({
      ...course,
      imageUrl: course.fileKey ? await getImageUrl(course.fileKey) : null,
    }))
  );

  return coursesWithImages;
}

export async function getEnrolledCourses(): Promise<EnrolledCourse[]> {
  const user = await getCachedUser();
  return fetchEnrolledCourses(user.id);
}
