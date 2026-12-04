"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import {
  buildCourseFilterQuery,
  type CourseProgressStatus,
  type CourseSortOption,
  type CourseStatusFilter,
  type ParsedCourseFilters,
} from "@/lib/course-filters";
import { cn } from "@/lib/utils";

interface CourseFilterBarProps {
  categories: string[];
  filters: ParsedCourseFilters;
  totalCoursesCount: number;
  filteredCoursesCount: number;
  showPriceSort?: boolean;
  showProgressFilter?: boolean;
  showStatusFilter?: boolean;
}

const LEVEL_OPTIONS = [
  { value: "all", label: "All Levels" },
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
] as const;

const STATUS_OPTIONS: { value: CourseStatusFilter; label: string }[] = [
  { value: "all", label: "All Statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
  { value: "ARCHIVED", label: "Archived" },
];

const PROGRESS_OPTIONS: { value: CourseProgressStatus; label: string }[] = [
  { value: "all", label: "All Progress" },
  { value: "in-progress", label: "In Progress" },
  { value: "not-started", label: "Not Started" },
  { value: "completed", label: "Completed" },
];

export function CourseFilterBar({
  categories,
  filters,
  totalCoursesCount,
  filteredCoursesCount,
  showPriceSort = false,
  showProgressFilter = false,
  showStatusFilter = false,
}: CourseFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(filters.q);
  const [prevFiltersQ, setPrevFiltersQ] = useState(filters.q);
  const debouncedSearch = useDebounce(searchValue, 300);
  const prevDebouncedRef = useRef(debouncedSearch);

  if (filters.q !== prevFiltersQ) {
    setPrevFiltersQ(filters.q);
    setSearchValue(filters.q);
  }

  const applyFilters = (patch: Partial<ParsedCourseFilters>) => {
    const nextFilters: ParsedCourseFilters = {
      ...filters,
      ...patch,
      page: 1,
    };
    const query = buildCourseFilterQuery(nextFilters);
    startTransition(() => {
      router.replace(`${pathname}${query}`, { scroll: false });
    });
  };

  useEffect(() => {
    if (debouncedSearch === prevDebouncedRef.current) return;
    prevDebouncedRef.current = debouncedSearch;

    const trimmed = debouncedSearch.trim();
    if (trimmed !== filters.q) {
      applyFilters({ q: trimmed });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const hasExtraFilter = showProgressFilter || showStatusFilter;

  const hasActiveFilters =
    filters.q.length > 0 ||
    filters.category !== "all" ||
    filters.level !== "all" ||
    filters.status !== "all" ||
    filters.progress !== "all" ||
    filters.sort !== "newest";

  const handleReset = () => {
    setSearchValue("");
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  const sortOptions: { value: CourseSortOption; label: string }[] = [
    { value: "newest", label: "Newest" },
    { value: "title-asc", label: "Title: A → Z" },
    ...(showPriceSort
      ? ([
          { value: "price-asc", label: "Price: Low to High" },
          { value: "price-desc", label: "Price: High to Low" },
        ] satisfies { value: CourseSortOption; label: string }[])
      : []),
    ...(showProgressFilter
      ? ([{ value: "progress-desc", label: "Most Progress" }] satisfies {
          value: CourseSortOption;
          label: string;
        }[])
      : []),
    { value: "duration-asc", label: "Shortest First" },
    { value: "duration-desc", label: "Longest First" },
  ];

  return (
    <div
      className={cn(
        "rounded-2xl border border-border/80 bg-card/70 backdrop-blur-md p-4 sm:p-5 space-y-4 transition-opacity",
        isPending && "opacity-75",
      )}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        {/* Search */}
        <div
          className={cn(
            "relative sm:col-span-2",
            hasExtraFilter ? "lg:col-span-3" : "lg:col-span-5",
          )}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search courses by title, topic, or category..."
            aria-label="Search courses"
            className="pl-9 pr-9 bg-background/60"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                applyFilters({ q: "" });
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Category */}
        <div className="lg:col-span-3">
          <Select
            value={filters.category}
            onValueChange={(val) => applyFilters({ category: val ?? "all" })}
          >
            <SelectTrigger
              className="w-full bg-background/60"
              aria-label="Filter by category"
            >
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Level */}
        <div className="lg:col-span-2">
          <Select
            value={filters.level}
            onValueChange={(val) => applyFilters({ level: val ?? "all" })}
          >
            <SelectTrigger
              className="w-full bg-background/60"
              aria-label="Filter by level"
            >
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent>
              {LEVEL_OPTIONS.map((lvl) => (
                <SelectItem key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status (admin courses only) */}
        {showStatusFilter && (
          <div className="lg:col-span-2">
            <Select
              value={filters.status}
              onValueChange={(val) =>
                applyFilters({ status: (val ?? "all") as CourseStatusFilter })
              }
            >
              <SelectTrigger
                className="w-full bg-background/60"
                aria-label="Filter by status"
              >
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Progress (enrolled courses only) */}
        {showProgressFilter && (
          <div className="lg:col-span-2">
            <Select
              value={filters.progress}
              onValueChange={(val) =>
                applyFilters({
                  progress: (val ?? "all") as CourseProgressStatus,
                })
              }
            >
              <SelectTrigger
                className="w-full bg-background/60"
                aria-label="Filter by progress"
              >
                <SelectValue placeholder="All Progress" />
              </SelectTrigger>
              <SelectContent>
                {PROGRESS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Sort */}
        <div className="lg:col-span-2">
          <Select
            value={filters.sort}
            onValueChange={(val) =>
              applyFilters({ sort: (val ?? "newest") as CourseSortOption })
            }
          >
            <SelectTrigger
              className="w-full bg-background/60"
              aria-label="Sort courses"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary & Active Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/60 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <SlidersHorizontal className="size-3.5 text-primary" />
            {filteredCoursesCount} of {totalCoursesCount}{" "}
            {totalCoursesCount === 1 ? "course" : "courses"}
          </span>

          {filters.category !== "all" && (
            <Badge
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-secondary/80"
              onClick={() => applyFilters({ category: "all" })}
            >
              {filters.category}
              <X className="size-3" />
            </Badge>
          )}
          {filters.level !== "all" && (
            <Badge
              variant="secondary"
              className="gap-1 cursor-pointer capitalize hover:bg-secondary/80"
              onClick={() => applyFilters({ level: "all" })}
            >
              {filters.level.toLowerCase()}
              <X className="size-3" />
            </Badge>
          )}
          {showStatusFilter && filters.status !== "all" && (
            <Badge
              variant="secondary"
              className="gap-1 cursor-pointer capitalize hover:bg-secondary/80"
              onClick={() => applyFilters({ status: "all" })}
            >
              {filters.status.toLowerCase()}
              <X className="size-3" />
            </Badge>
          )}
          {showProgressFilter && filters.progress !== "all" && (
            <Badge
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-secondary/80"
              onClick={() => applyFilters({ progress: "all" })}
            >
              {
                PROGRESS_OPTIONS.find((o) => o.value === filters.progress)
                  ?.label
              }
              <X className="size-3" />
            </Badge>
          )}
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleReset}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Clear all filters
          </Button>
        )}
      </div>
    </div>
  );
}
