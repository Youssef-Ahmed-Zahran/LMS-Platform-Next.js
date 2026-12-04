import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getCachedUser } from "@/app/data/user/require-user";
import {
  computePaginationMeta,
  DEFAULT_COURSES_PAGE_SIZE,
  type CourseProgressStatus,
  type CourseSortOption,
  type PaginatedCoursesResult,
  type ParsedCourseFilters,
} from "@/lib/course-filters";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { getImageUrl } from "@/lib/get-image-url";
import {
  buildCourseOrderBy,
  buildPublishedCourseWhere,
} from "@/lib/server-course-queries";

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

function buildEnrolledCourseSelect(userId: string) {
  return {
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
          orderBy: { position: "asc" as const },
          select: {
            id: true,
            title: true,
            position: true,
            lessons: {
              orderBy: { position: "asc" as const },
              select: {
                id: true,
                title: true,
                position: true,
                lessonProgress: {
                  where: { userId },
                  select: { completed: true },
                },
              },
            },
          },
        },
      },
    },
  };
}

function buildSqlOrderClause(sort: CourseSortOption): Prisma.Sql {
  switch (sort) {
    case "progress-desc":
      return Prisma.sql`"progressPct" DESC, "enrolledUpdatedAt" DESC`;
    case "title-asc":
      return Prisma.sql`"title" ASC`;
    case "duration-asc":
      return Prisma.sql`"duration" ASC`;
    case "duration-desc":
      return Prisma.sql`"duration" DESC`;
    case "newest":
    default:
      return Prisma.sql`"enrolledUpdatedAt" DESC`;
  }
}

function buildProgressWhereSql(progress: CourseProgressStatus): Prisma.Sql {
  switch (progress) {
    case "not-started":
      return Prisma.sql`WHERE "progressPct" = 0`;
    case "in-progress":
      return Prisma.sql`WHERE "progressPct" > 0 AND "progressPct" < 100`;
    case "completed":
      return Prisma.sql`WHERE "progressPct" = 100`;
    case "all":
    default:
      return Prisma.empty;
  }
}

async function queryEnrolledCourseIdsByProgress(
  userId: string,
  q: string,
  category: string,
  level: string,
  progress: CourseProgressStatus,
  sort: CourseSortOption,
  requestedPage: number,
  pageSize: number
) {
  const searchPattern = q ? `%${q}%` : "";
  const qCondition = q
    ? Prisma.sql`AND (c.title ILIKE ${searchPattern} OR c."smallDescription" ILIKE ${searchPattern} OR c.category ILIKE ${searchPattern})`
    : Prisma.empty;
  const categoryCondition =
    category !== "all"
      ? Prisma.sql`AND LOWER(c.category) = LOWER(${category})`
      : Prisma.empty;
  const levelCondition =
    level === "BEGINNER" || level === "INTERMEDIATE" || level === "ADVANCED"
      ? Prisma.sql`AND c.level = ${level}::"CourseLevel"`
      : Prisma.empty;

  const progressFilterSql = buildProgressWhereSql(progress);
  const orderSql = buildSqlOrderClause(sort);

  const filteredCte = Prisma.sql`
    WITH enrolled_progress AS (
      SELECT
        c.id AS "courseId",
        MAX(e."updatedAt") AS "enrolledUpdatedAt",
        c.title AS "title",
        c.duration AS "duration",
        CASE
          WHEN COUNT(DISTINCT l.id) = 0 THEN 0
          ELSE ROUND(
            (COUNT(DISTINCT CASE WHEN lp.completed = true THEN l.id END)::numeric * 100.0)
            / COUNT(DISTINCT l.id)::numeric
          )::int
        END AS "progressPct"
      FROM "Enrollment" e
      INNER JOIN "course" c ON c.id = e."courseId"
      LEFT JOIN "chapter" ch ON ch."courseId" = c.id
      LEFT JOIN "lesson" l ON l."chapterId" = ch.id
      LEFT JOIN "LessonProgress" lp ON lp."lessonId" = l.id AND lp."userId" = ${userId}
      WHERE e."userId" = ${userId}
        AND e.status = 'ACTIVE'::"EnrollmentStatus"
        AND c.status = 'PUBLISHED'::"courseStatus"
        ${qCondition}
        ${categoryCondition}
        ${levelCondition}
      GROUP BY c.id, c.title, c.duration
    ),
    filtered AS (
      SELECT * FROM enrolled_progress
      ${progressFilterSql}
    )
  `;

  const countRows = await prisma.$queryRaw<{ count: number }[]>(Prisma.sql`
    ${filteredCte}
    SELECT COUNT(*)::int AS count FROM filtered
  `);

  const totalItems = countRows[0]?.count ?? 0;
  const meta = computePaginationMeta(totalItems, requestedPage, pageSize);

  if (totalItems === 0) {
    return { courseIds: [] as string[], meta };
  }

  const pageRows = await prisma.$queryRaw<{ courseId: string }[]>(Prisma.sql`
    ${filteredCte}
    SELECT "courseId"
    FROM filtered
    ORDER BY ${orderSql}
    LIMIT ${meta.pageSize} OFFSET ${meta.offset}
  `);

  return {
    courseIds: pageRows.map((row) => row.courseId),
    meta,
  };
}

async function fetchEnrolledCoursesPage(
  userId: string,
  q: string,
  category: string,
  level: string,
  progress: CourseProgressStatus,
  sort: CourseSortOption,
  page: number,
  pageSize: number
): Promise<PaginatedCoursesResult<EnrolledCourse>> {
  "use cache";
  cacheTag(`enrolled-courses:${userId}`);
  cacheLife("minutes");

  const totalCatalogCount = await prisma.enrollment.count({
    where: {
      userId,
      status: "ACTIVE",
      course: { status: "PUBLISHED" },
    },
  });

  if (totalCatalogCount === 0) {
    return {
      items: [],
      totalCatalogCount: 0,
      ...computePaginationMeta(0, 1, pageSize),
    };
  }

  const courseSelect = buildEnrolledCourseSelect(userId);
  const needsSqlProgressQuery =
    progress !== "all" || sort === "progress-desc";

  let coursesPage: Omit<EnrolledCourse, "imageUrl">[] = [];
  let meta = computePaginationMeta(0, page, pageSize);

  if (needsSqlProgressQuery) {
    const result = await queryEnrolledCourseIdsByProgress(
      userId,
      q,
      category,
      level,
      progress,
      sort,
      page,
      pageSize
    );
    meta = result.meta;

    if (result.courseIds.length > 0) {
      const rows = await prisma.enrollment.findMany({
        where: {
          userId,
          status: "ACTIVE",
          courseId: { in: result.courseIds },
        },
        select: courseSelect,
      });

      const byId = new Map(rows.map((r) => [r.course.id, r.course]));
      coursesPage = result.courseIds
        .map((id) => byId.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
    }
  } else {
    const enrollmentWhere = {
      userId,
      status: "ACTIVE" as const,
      course: buildPublishedCourseWhere({ q, category, level }),
    };

    const totalItems = await prisma.enrollment.count({
      where: enrollmentWhere,
    });
    meta = computePaginationMeta(totalItems, page, pageSize);

    if (totalItems > 0) {
      const orderBy =
        sort === "newest"
          ? { updatedAt: "desc" as const }
          : { course: buildCourseOrderBy(sort) };

      const enrollments = await prisma.enrollment.findMany({
        where: enrollmentWhere,
        orderBy,
        skip: meta.offset,
        take: meta.pageSize,
        select: courseSelect,
      });
      coursesPage = enrollments.map((e) => e.course);
    }
  }

  const items = await Promise.all(
    coursesPage.map(async (course) => ({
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

export async function getEnrolledCourses(
  filters: ParsedCourseFilters,
  pageSize: number = DEFAULT_COURSES_PAGE_SIZE
): Promise<PaginatedCoursesResult<EnrolledCourse>> {
  const user = await getCachedUser();
  return fetchEnrolledCoursesPage(
    user.id,
    filters.q,
    filters.category,
    filters.level,
    filters.progress,
    filters.sort,
    filters.page,
    pageSize
  );
}
