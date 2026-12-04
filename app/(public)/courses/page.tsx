import { Suspense } from "react";
import { BookOpen } from "lucide-react";
import { getAllCourses } from "@/app/data/course/get-all-courses";
import { getCategories } from "@/app/data/course/get-categories";
import { CoursesGridShell } from "@/components/courses/CoursesGridShell";
import { CoursesGridSkeleton } from "@/components/courses/CoursesGridSkeleton";
import {
  DEFAULT_COURSES_PAGE_SIZE,
  parseCourseFilterParams,
} from "@/lib/course-filters";
import { PublicCourseCard } from "../_components/PublicCourseCard";

interface PublicCoursesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function CoursesList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const filters = parseCourseFilterParams(rawParams);

  const [paginated, dbCategories] = await Promise.all([
    getAllCourses(filters, DEFAULT_COURSES_PAGE_SIZE),
    getCategories(),
  ]);

  if (paginated.totalCatalogCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
        <div className="rounded-full bg-muted p-6">
          <BookOpen className="size-10 text-muted-foreground" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">No courses yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Check back soon — new courses are on their way!
          </p>
        </div>
      </div>
    );
  }

  return (
    <CoursesGridShell
      categories={dbCategories.map((c) => c.name)}
      filters={filters}
      totalCatalogCount={paginated.totalCatalogCount}
      totalItems={paginated.totalItems}
      totalPages={paginated.totalPages}
      currentPage={paginated.currentPage}
      startIndex={paginated.startIndex}
      endIndex={paginated.endIndex}
      resetHref="/courses"
      emptyFilteredDescription="Try adjusting your search term, category, or level filter."
      showPriceSort
    >
      {paginated.items.map((course, index) => (
        <PublicCourseCard
          key={course.id}
          course={course}
          priority={index < 3}
        />
      ))}
    </CoursesGridShell>
  );
}

export default function PublicCoursesPage({
  searchParams,
}: PublicCoursesPageProps) {
  return (
    <div className="py-10 md:py-14 space-y-10">
      <div className="relative rounded-3xl border border-border/80 bg-card/60 backdrop-blur-md p-7 sm:p-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/12 blur-3xl"
        />
        <div className="relative max-w-2xl space-y-3">
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-primary">
            Course Catalog
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
            Explore All Courses
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Curated, hands-on courses built to take you from fundamentals to
            production mastery at your own pace.
          </p>
        </div>
      </div>

      <Suspense fallback={<CoursesGridSkeleton />}>
        <CoursesList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
