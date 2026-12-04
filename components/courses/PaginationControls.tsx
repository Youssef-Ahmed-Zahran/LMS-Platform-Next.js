"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  buildCourseFilterQuery,
  type ParsedCourseFilters,
} from "@/lib/course-filters";
import { cn } from "@/lib/utils";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  filters: ParsedCourseFilters;
}

function getVisiblePages(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  filters,
}: PaginationControlsProps) {
  const pathname = usePathname();

  if (totalItems === 0) return null;

  const pageHref = (page: number) =>
    `${pathname}${buildCourseFilterQuery({ ...filters, page })}`;

  const visiblePages = getVisiblePages(currentPage, totalPages);
  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  return (
    <nav
      aria-label="Course pagination"
      className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border/60"
    >
      <p className="text-xs font-mono text-muted-foreground">
        Showing {startIndex}–{endIndex} of {totalItems}{" "}
        {totalItems === 1 ? "course" : "courses"} · Page {currentPage} of{" "}
        {totalPages}
      </p>

      <div className="flex items-center gap-1.5">
        {isFirst ? (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-45 rounded-xl",
            )}
          >
            <ChevronLeft className="size-4 mr-1" />
            Prev
          </span>
        ) : (
          <Link
            href={pageHref(currentPage - 1)}
            prefetch={true}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-xl",
            )}
          >
            <ChevronLeft className="size-4 mr-1" />
            Prev
          </Link>
        )}

        <div className="flex items-center gap-1">
          {visiblePages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-xs text-muted-foreground select-none"
              >
                ...
              </span>
            ) : (
              <Link
                key={entry}
                href={pageHref(entry)}
                prefetch={true}
                aria-current={entry === currentPage ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: entry === currentPage ? "default" : "outline",
                    size: "icon-sm",
                  }),
                  "rounded-xl font-mono text-xs",
                )}
              >
                {entry}
              </Link>
            ),
          )}
        </div>

        {isLast ? (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none opacity-45 rounded-xl",
            )}
          >
            Next
            <ChevronRight className="size-4 ml-1" />
          </span>
        ) : (
          <Link
            href={pageHref(currentPage + 1)}
            prefetch={true}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-xl",
            )}
          >
            Next
            <ChevronRight className="size-4 ml-1" />
          </Link>
        )}
      </div>
    </nav>
  );
}
