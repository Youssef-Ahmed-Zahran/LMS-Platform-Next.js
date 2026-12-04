import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getCachedAdminSession } from "@/app/data/admin/require-admin";
import { tryCatch } from "@/hooks/try-catch";
import {
  computePaginationMeta,
  DEFAULT_COURSES_PAGE_SIZE,
  type CourseSortOption,
  type CourseStatusFilter,
  type PaginatedCoursesResult,
  type ParsedCourseFilters,
} from "@/lib/course-filters";
import { prisma } from "@/lib/db";
import { getImageUrl } from "@/lib/get-image-url";
import {
  buildCourseOrderBy,
  buildCourseWhere,
} from "@/lib/server-course-queries";

export type AdminCourse = {
  id: string;
  title: string;
  smallDescription: string;
  fileKey: string;
  imageUrl?: string | null;
  price: number;
  duration: number;
  level: string;
  category: string;
  slug: string;
  status: string;
  createdAt: Date;
  _count: { chapters: number };
};

// ── Cached DB + presigned-URL fetch ──────────────────────────────────────────
// Runs filtering, sorting, counting, and pagination directly in PostgreSQL.
// Invalidated by updateTag(`courses-list:${userId}`) from Server Actions.
async function fetchAdminCoursesPage(
  userId: string,
  q: string,
  category: string,
  level: string,
  status: CourseStatusFilter,
  sort: CourseSortOption,
  page: number,
  pageSize: number
): Promise<PaginatedCoursesResult<AdminCourse>> {
  "use cache";
  cacheTag(`courses-list:${userId}`);
  cacheLife("minutes");

  const where = buildCourseWhere({ userId, q, category, level, status });
  const orderBy = buildCourseOrderBy(sort);

  const [catalogCountRes, filteredCountRes] = await Promise.all([
    tryCatch(prisma.course.count({ where: { userId } })),
    tryCatch(prisma.course.count({ where })),
  ]);

  const totalCatalogCount = catalogCountRes.data ?? 0;
  const totalItems = filteredCountRes.data ?? 0;
  const meta = computePaginationMeta(totalItems, page, pageSize);

  if (totalItems === 0) {
    return {
      items: [],
      totalCatalogCount,
      ...meta,
    };
  }

  const { data: courses, error } = await tryCatch(
    prisma.course.findMany({
      where,
      orderBy,
      skip: meta.offset,
      take: meta.pageSize,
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
    })
  );

  if (error || !courses) {
    return {
      items: [],
      totalCatalogCount,
      ...meta,
    };
  }

  const items = await Promise.all(
    courses.map(async (course) => ({
      ...course,
      imageUrl: course.fileKey ? await getImageUrl(course.fileKey) : null,
    }))
  );

  return {
    items,
    totalCatalogCount,
    ...meta,
  };
}

// ── Public API (dynamic — reads headers for auth, then hits cache) ────────────
export async function adminGetCourses(
  filters: Pick<
    ParsedCourseFilters,
    "q" | "category" | "level" | "status" | "sort" | "page"
  >,
  pageSize: number = DEFAULT_COURSES_PAGE_SIZE
): Promise<PaginatedCoursesResult<AdminCourse> | null> {
  const session = await getCachedAdminSession();
  if (!session) return null;

  return fetchAdminCoursesPage(
    session.user.id,
    filters.q,
    filters.category,
    filters.level,
    filters.status,
    filters.sort,
    filters.page,
    pageSize
  );
}
