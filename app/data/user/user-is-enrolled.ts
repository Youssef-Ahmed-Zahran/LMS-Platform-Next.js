import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * checkIfCourseBought
 *
 * Returns true when the given user has an ACTIVE enrollment for the course.
 * Used to gate the EnrollmentButton and protect lesson content.
 */
export async function checkIfCourseBought(
  userId: string,
  courseId: string,
): Promise<boolean> {
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      userId,
      courseId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  return enrollment !== null;
}

/**
 * getCachedCourseEnrollment
 *
 * Browser-cached enrollment check for public course pages using
 * `"use cache: private"` so Next.js can prefetch and reuse the result
 * across client navigations without forcing the whole page dynamic.
 */
export async function getCachedCourseEnrollment(
  courseId: string,
): Promise<boolean> {
  "use cache: private";
  cacheLife("minutes");

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return false;
  }

  cacheTag(`enrolled-courses:${session.user.id}`);
  return checkIfCourseBought(session.user.id, courseId);
}
