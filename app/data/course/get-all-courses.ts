import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { tryCatch } from "@/hooks/try-catch";
import {
  computePaginationMeta,
  DEFAULT_COURSES_PAGE_SIZE,
  type CourseSortOption,
  type PaginatedCoursesResult,
  type ParsedCourseFilters,
} from "@/lib/course-filters";
import { prisma } from "@/lib/db";
import { getImageUrl } from "@/lib/get-image-url";
import {
  buildCourseOrderBy,
  buildPublishedCourseWhere,
} from "@/lib/server-course-queries";

export type PublicCourse = {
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
  _count: { chapters: number };
};

// ── Cached DB + presigned-URL fetch ──────────────────────────────────────────
// Runs filtering, sorting, counting, and pagination directly in PostgreSQL.
// Only generates S3 presigned URLs for the current page's items.
async function fetchPublicCoursesPage(
  q: string,
  category: string,
  level: string,
  sort: CourseSortOption,
  page: number,
  pageSize: number
): Promise<PaginatedCoursesResult<PublicCourse>> {
  "use cache";
  cacheTag("public-courses-list");
  cacheLife("minutes");

  const where = buildPublishedCourseWhere({ q, category, level });
  const orderBy = buildCourseOrderBy(sort);

  const [catalogCountRes, filteredCountRes] = await Promise.all([
    tryCatch(prisma.course.count({ where: { status: "PUBLISHED" } })),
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

export async function getAllCourses(
  filters: Pick<ParsedCourseFilters, "q" | "category" | "level" | "sort" | "page">,
  pageSize: number = DEFAULT_COURSES_PAGE_SIZE
): Promise<PaginatedCoursesResult<PublicCourse>> {
  return fetchPublicCoursesPage(
    filters.q,
    filters.category,
    filters.level,
    filters.sort,
    filters.page,
    pageSize
  );
}
