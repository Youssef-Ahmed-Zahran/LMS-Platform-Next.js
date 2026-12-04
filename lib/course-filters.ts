export type CourseProgressStatus =
  | "all"
  | "not-started"
  | "in-progress"
  | "completed";

export type CourseStatusFilter = "all" | "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type CourseSortOption =
  | "newest"
  | "title-asc"
  | "duration-asc"
  | "duration-desc"
  | "price-asc"
  | "price-desc"
  | "progress-desc";

export interface ParsedCourseFilters {
  q: string;
  category: string;
  level: string;
  status: CourseStatusFilter;
  progress: CourseProgressStatus;
  sort: CourseSortOption;
  page: number;
}

export interface PaginatedCoursesResult<T> {
  items: T[];
  totalCatalogCount: number;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  startIndex: number;
  endIndex: number;
}

export const DEFAULT_COURSES_PAGE_SIZE = 6;

const VALID_PROGRESS = new Set<CourseProgressStatus>([
  "all",
  "not-started",
  "in-progress",
  "completed",
]);

const VALID_STATUS = new Set<CourseStatusFilter>([
  "all",
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

const VALID_SORTS = new Set<CourseSortOption>([
  "newest",
  "title-asc",
  "duration-asc",
  "duration-desc",
  "price-asc",
  "price-desc",
  "progress-desc",
]);

function firstParam(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/**
 * Normalizes Next.js `searchParams` into typed course filter & pagination values.
 */
export function parseCourseFilterParams(
  raw: Record<string, string | string[] | undefined>
): ParsedCourseFilters {
  const q = (firstParam(raw.q) ?? "").trim();
  const category = (firstParam(raw.category) ?? "all").trim() || "all";
  const rawLevel = (firstParam(raw.level) ?? "all").trim().toUpperCase();
  const level =
    rawLevel === "BEGINNER" ||
    rawLevel === "INTERMEDIATE" ||
    rawLevel === "ADVANCED"
      ? rawLevel
      : "all";

  const rawStatus = (firstParam(raw.status) ?? "all").trim().toUpperCase();
  const status: CourseStatusFilter = VALID_STATUS.has(
    rawStatus as CourseStatusFilter
  )
    ? (rawStatus as CourseStatusFilter)
    : "all";

  const rawProgress = (
    firstParam(raw.progress) ?? "all"
  ).trim() as CourseProgressStatus;
  const progress = VALID_PROGRESS.has(rawProgress) ? rawProgress : "all";

  const rawSort = (firstParam(raw.sort) ?? "newest").trim() as CourseSortOption;
  const sort = VALID_SORTS.has(rawSort) ? rawSort : "newest";

  const parsedPage = Number.parseInt(firstParam(raw.page) ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return { q, category, level, status, progress, sort, page };
}

/**
 * Builds a clean URL query string omitting default filter/page values.
 */
export function buildCourseFilterQuery(
  filters: Partial<ParsedCourseFilters>
): string {
  const params = new URLSearchParams();

  if (filters.q && filters.q.trim().length > 0) {
    params.set("q", filters.q.trim());
  }
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.level && filters.level !== "all") {
    params.set("level", filters.level);
  }
  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters.progress && filters.progress !== "all") {
    params.set("progress", filters.progress);
  }
  if (filters.sort && filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

/**
 * Computes clamped pagination bounds from a total database row count.
 */
export function computePaginationMeta(
  totalItems: number,
  requestedPage: number,
  pageSize: number = DEFAULT_COURSES_PAGE_SIZE
) {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.max(1, Math.min(requestedPage, totalPages));
  const offset = (currentPage - 1) * safePageSize;

  return {
    totalItems,
    totalPages,
    currentPage,
    pageSize: safePageSize,
    offset,
    startIndex: totalItems === 0 ? 0 : offset + 1,
    endIndex: Math.min(offset + safePageSize, totalItems),
  };
}
