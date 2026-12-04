import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";
import { getCategories } from "@/app/data/course/get-categories";
import { getEnrolledCourses } from "@/app/data/user/get-enrolled-courses";
import { CoursesGridShell } from "@/components/courses/CoursesGridShell";
import { CoursesGridSkeleton } from "@/components/courses/CoursesGridSkeleton";
import { buttonVariants } from "@/components/ui/button";
import {
  DEFAULT_COURSES_PAGE_SIZE,
  parseCourseFilterParams,
} from "@/lib/course-filters";
import { EnrolledCourseCard } from "./_components/EnrolledCourseCard";

interface EnrolledCoursesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function EnrolledCoursesList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const filters = parseCourseFilterParams(rawParams);

  const [paginated, dbCategories] = await Promise.all([
    getEnrolledCourses(filters, DEFAULT_COURSES_PAGE_SIZE),
    getCategories(),
  ]);

  if (paginated.totalCatalogCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 px-4 gap-4 text-center">
        <div className="rounded-full bg-muted p-4">
          <BookOpen className="size-8 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">No enrolled courses yet</h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            Explore our catalog and enroll in a course to start learning at your
            own pace.
          </p>
        </div>
        <Link href="/courses" className={buttonVariants()}>
          <Compass className="size-4 mr-2" />
          Browse Courses
        </Link>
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
      resetHref="/dashboard/courses"
      emptyFilteredTitle="No enrolled courses match your filters"
      emptyFilteredDescription="Try adjusting your search, category, level, or progress filter."
      showProgressFilter
    >
      {paginated.items.map((course, index) => (
        <EnrolledCourseCard
          key={course.id}
          course={course}
          priority={index === 0}
        />
      ))}
    </CoursesGridShell>
  );
}

export default function EnrolledCoursesPage({
  searchParams,
}: EnrolledCoursesPageProps) {
  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      <div className="relative rounded-3xl border border-border/80 bg-card/70 backdrop-blur-md p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 size-52 rounded-full bg-primary/12 blur-3xl"
        />
        <div className="relative space-y-1.5">
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-primary">
            Student Studio
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight">
            My Learning
          </h1>
          <p className="text-sm text-muted-foreground">
            Continue watching your enrolled courses chapter by chapter
          </p>
        </div>
        <Link
          href="/courses"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "relative rounded-xl glass-surface",
          })}
        >
          <Compass className="size-4 mr-2" />
          Browse All Courses
        </Link>
      </div>

      <Suspense fallback={<CoursesGridSkeleton />}>
        <EnrolledCoursesList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
