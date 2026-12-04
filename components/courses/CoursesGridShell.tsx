import Link from "next/link";
import { SearchX } from "lucide-react";
import { CourseFilterBar } from "@/components/courses/CourseFilterBar";
import { PaginationControls } from "@/components/courses/PaginationControls";
import { buttonVariants } from "@/components/ui/button";
import type { ParsedCourseFilters } from "@/lib/course-filters";

interface CoursesGridShellProps {
  categories: string[];
  filters: ParsedCourseFilters;
  totalCatalogCount: number;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
  resetHref: string;
  emptyFilteredTitle?: string;
  emptyFilteredDescription?: string;
  showPriceSort?: boolean;
  showProgressFilter?: boolean;
  showStatusFilter?: boolean;
  children: React.ReactNode;
}

/**
 * Reusable course browser layout wrapping `CourseFilterBar`, a 3-column grid
 * (or filtered empty state), and `PaginationControls`.
 */
export function CoursesGridShell({
  categories,
  filters,
  totalCatalogCount,
  totalItems,
  totalPages,
  currentPage,
  startIndex,
  endIndex,
  resetHref,
  emptyFilteredTitle = "No courses match your filters",
  emptyFilteredDescription = "Try adjusting your search term, category, or filter options.",
  showPriceSort = false,
  showProgressFilter = false,
  showStatusFilter = false,
  children,
}: CoursesGridShellProps) {
  return (
    <div className="space-y-6">
      <CourseFilterBar
        categories={categories}
        filters={filters}
        totalCoursesCount={totalCatalogCount}
        filteredCoursesCount={totalItems}
        showPriceSort={showPriceSort}
        showProgressFilter={showProgressFilter}
        showStatusFilter={showStatusFilter}
      />

      {totalItems === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 px-4 text-center gap-4">
          <div className="rounded-full bg-muted p-4">
            <SearchX className="size-8 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">{emptyFilteredTitle}</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {emptyFilteredDescription}
            </p>
          </div>
          <Link
            href={resetHref}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {children}
          </div>

          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
            filters={filters}
          />
        </>
      )}
    </div>
  );
}
