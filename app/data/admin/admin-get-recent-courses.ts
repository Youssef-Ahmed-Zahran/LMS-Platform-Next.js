import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { AdminCourse } from "@/app/data/admin/admin-get-courses";
import { requireAdminAction } from "@/app/data/admin/require-admin";
import { tryCatch } from "@/hooks/try-catch";
import { prisma } from "@/lib/db";
import { getImageUrl } from "@/lib/get-image-url";

// ── Cached DB + presigned-URL fetch ──────────────────────────────────────────
// Shares the `courses-list:${userId}` tag with `adminGetCourses` so course
// create/edit/delete actions invalidate both automatically.
async function fetchRecentCoursesWithImages(
  userId: string
): Promise<AdminCourse[]> {
  "use cache";
  cacheTag(`courses-list:${userId}`);
  cacheLife("minutes");

  const { data: courses, error } = await tryCatch(
    prisma.course.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        smallDescription: true,
        fileKey: true,
        price: true,
        duration: true,
        level: true,
        category: true,
        slug: true,
        status: true,
        createdAt: true,
        _count: { select: { chapters: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    })
  );

  if (error || !courses) return [];

  return Promise.all(
    courses.map(async (course) => ({
      ...course,
      imageUrl: course.fileKey ? await getImageUrl(course.fileKey) : null,
    }))
  );
}

// ── Public API ────────────────────────────────────────────────────────────────
export async function adminGetRecentCourses(): Promise<AdminCourse[] | null> {
  const adminCheck = await requireAdminAction();
  if (!adminCheck.authorized) return null;

  return fetchRecentCoursesWithImages(adminCheck.session.user.id);
}
