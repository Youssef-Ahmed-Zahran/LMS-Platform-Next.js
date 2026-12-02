import "server-only";

import { requireAdminAction } from "@/app/data/admin/require-admin";
import { tryCatch } from "@/hooks/try-catch";
import { prisma } from "@/lib/db";
import { cacheLife, cacheTag } from "next/cache";

export type DashboardStats = {
  totalSignups: number;
  totalCustomers: number;
  totalCourses: number;
  totalLessons: number;
};

// ── Cached aggregation query ──────────────────────────────────────────────────
// Runs four parallel counts in a single $transaction for efficiency.
// Cache is tagged so it can be invalidated when courses / enrollments change.
async function fetchDashboardStats(): Promise<DashboardStats> {
  "use cache";
  cacheTag("dashboard-stats");
  cacheLife("minutes");

  const { data, error } = await tryCatch(
    prisma.$transaction([
      // All registered platform users
      prisma.user.count(),

      // Users who have at least one ACTIVE enrollment (unique)
      prisma.enrollment.findMany({
        where: { status: "ACTIVE" },
        select: { userId: true },
        distinct: ["userId"],
      }),

      // Published courses only
      prisma.course.count({
        where: { status: "PUBLISHED" },
      }),

      // All lessons across every chapter / course
      prisma.lesson.count(),
    ])
  );

  if (error || !data) {
    return {
      totalSignups: 0,
      totalCustomers: 0,
      totalCourses: 0,
      totalLessons: 0,
    };
  }

  const [totalSignups, activeEnrollmentGroups, totalCourses, totalLessons] =
    data;

  return {
    totalSignups,
    totalCustomers: activeEnrollmentGroups.length,
    totalCourses,
    totalLessons,
  };
}

// ── Public API ────────────────────────────────────────────────────────────────
export async function adminGetDashboardStats(): Promise<DashboardStats | null> {
  const adminCheck = await requireAdminAction();
  if (!adminCheck.authorized) return null;

  return fetchDashboardStats();
}
