import "server-only";

import { requireAdminAction } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/db";
import { cacheLife, cacheTag } from "next/cache";
import { tryCatch } from "@/hooks/try-catch";

export type EnrollmentStat = {
  date: string; // "YYYY-MM-DD"
  enrollments: number;
};

// ── Cached daily enrollment aggregation ──────────────────────────────────────
// Groups ACTIVE enrollments by calendar day (UTC) for the last 90 days.
// Uses a raw PostgreSQL query so we can use date_trunc without loading every row.
async function fetchEnrollmentStats(): Promise<EnrollmentStat[]> {
  "use cache";
  cacheTag("enrollment-stats");
  cacheLife("minutes");

  type RawRow = { day: Date; count: bigint };

  const { data: rows, error } = await tryCatch(
    prisma.$queryRaw<RawRow[]>`
      SELECT
        date_trunc('day', "createdAt" AT TIME ZONE 'UTC') AS day,
        COUNT(*)::bigint                                   AS count
      FROM "Enrollment"
      WHERE
        status      = 'ACTIVE'
        AND "createdAt" >= NOW() - INTERVAL '90 days'
      GROUP BY day
      ORDER BY day ASC
    `
  );

  if (error || !rows) return [];

  return rows.map((row) => ({
    date: row.day.toISOString().slice(0, 10), // "YYYY-MM-DD"
    enrollments: Number(row.count),
  }));
}

// ── Public API ────────────────────────────────────────────────────────────────
export async function adminGetEnrollmentStats(): Promise<
  EnrollmentStat[] | null
> {
  const adminCheck = await requireAdminAction();
  if (!adminCheck.authorized) return null;

  return fetchEnrollmentStats();
}
