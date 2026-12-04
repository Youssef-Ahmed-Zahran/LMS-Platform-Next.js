import "server-only";

import type {
  CourseSortOption,
  CourseStatusFilter,
  ParsedCourseFilters,
} from "@/lib/course-filters";
import {
  CourseLevel,
  courseStatus,
  Prisma,
} from "@/lib/generated/prisma/client";

/**
 * Builds a Prisma `CourseWhereInput` for courses matching search text,
 * category, difficulty level, optional status, and optional owner `userId`.
 */
export function buildCourseWhere(
  filters: Pick<ParsedCourseFilters, "q" | "category" | "level"> & {
    status?: CourseStatusFilter;
    userId?: string;
  }
): Prisma.CourseWhereInput {
  const conditions: Prisma.CourseWhereInput[] = [];

  if (filters.userId) {
    conditions.push({ userId: filters.userId });
  }

  if (filters.status && filters.status !== "all") {
    conditions.push({ status: filters.status as courseStatus });
  }

  if (filters.q) {
    conditions.push({
      OR: [
        { title: { contains: filters.q, mode: "insensitive" } },
        { smallDescription: { contains: filters.q, mode: "insensitive" } },
        { category: { contains: filters.q, mode: "insensitive" } },
      ],
    });
  }

  if (filters.category !== "all") {
    conditions.push({
      category: { equals: filters.category, mode: "insensitive" },
    });
  }

  if (
    filters.level === "BEGINNER" ||
    filters.level === "INTERMEDIATE" ||
    filters.level === "ADVANCED"
  ) {
    conditions.push({ level: filters.level as CourseLevel });
  }

  if (conditions.length === 0) return {};
  return conditions.length === 1 ? conditions[0] : { AND: conditions };
}

/**
 * Convenience builder for student/public queries scoped to PUBLISHED courses.
 */
export function buildPublishedCourseWhere(
  filters: Pick<ParsedCourseFilters, "q" | "category" | "level">
): Prisma.CourseWhereInput {
  return buildCourseWhere({ ...filters, status: "PUBLISHED" });
}

/**
 * Maps a `CourseSortOption` to a Prisma `CourseOrderByWithRelationInput`.
 */
export function buildCourseOrderBy(
  sort: CourseSortOption
): Prisma.CourseOrderByWithRelationInput {
  switch (sort) {
    case "title-asc":
      return { title: "asc" };
    case "price-asc":
      return { price: "asc" };
    case "price-desc":
      return { price: "desc" };
    case "duration-asc":
      return { duration: "asc" };
    case "duration-desc":
      return { duration: "desc" };
    case "newest":
    default:
      return { createdAt: "desc" };
  }
}
