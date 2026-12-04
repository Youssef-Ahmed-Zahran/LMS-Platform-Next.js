import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { adminGetCourses } from "@/app/data/admin/admin-get-courses";
import { getCategories } from "@/app/data/course/get-categories";
import { CoursesGridShell } from "@/components/courses/CoursesGridShell";
import { CoursesGridSkeleton } from "@/components/courses/CoursesGridSkeleton";
import { buttonVariants } from "@/components/ui/button";
import {
  DEFAULT_COURSES_PAGE_SIZE,
  parseCourseFilterParams,
} from "@/lib/course-filters";
import { AdminCourseCard } from "./_components/AdminCourseCard";

interface AdminCoursesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function CourseList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const filters = parseCourseFilterParams(rawParams);

  const [paginated, dbCategories] = await Promise.all([
    adminGetCourses(filters, DEFAULT_COURSES_PAGE_SIZE),
    getCategories(),
  ]);

  if (!paginated) return null;

  if (paginated.totalCatalogCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <div className="rounded-full bg-muted p-4">
          <BookOpen className="size-8 text-muted-foreground" />
        </div>
        <div>
          <h3 className="font-semibold text-lg">No courses yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Create your first course to get started
          </p>
        </div>
        <Link className={buttonVariants()} href="/admin/courses/create">
          <Plus className="size-4 mr-2" />
          Create Your First Course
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
      resetHref="/admin/courses"
      showPriceSort
      showStatusFilter
    >
      {paginated.items.map((course, index) => (
        <AdminCourseCard
          key={course.id}
          course={course}
          priority={index === 0}
        />
      ))}
    </CoursesGridShell>
  );
}

export default function CoursesPage({ searchParams }: AdminCoursesPageProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Your Courses</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and organize your course catalog
          </p>
        </div>
        <Link className={buttonVariants()} href="/admin/courses/create">
          <Plus className="size-4 mr-2" />
          Create Course
        </Link>
      </div>

      <Suspense fallback={<CoursesGridSkeleton />}>
        <CourseList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
