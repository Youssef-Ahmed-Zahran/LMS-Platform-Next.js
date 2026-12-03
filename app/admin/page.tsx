import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Plus } from "lucide-react";

import { ChartAreaInteractive } from "@/components/dashboard/chart-area-interactive";
import { SectionCards } from "@/components/dashboard/section-cards";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { adminGetDashboardStats } from "@/app/data/admin/admin-get-dashboard-stats";
import { adminGetEnrollmentStats } from "@/app/data/admin/admin-get-enrollment-stats";
import { adminGetRecentCourses } from "@/app/data/admin/admin-get-recent-courses";
import { AdminCourseCard } from "@/app/admin/courses/_components/AdminCourseCard";

// ── Async data-fetching components ───────────────────────────────────────────
// Isolating dynamic work (headers → session) inside these components lets
// Next.js stream the page and only suspend the parts that are loading.

async function DashboardStatsSection() {
  const stats = await adminGetDashboardStats();
  if (!stats) return null;
  return <SectionCards stats={stats} />;
}

async function EnrollmentChartSection() {
  const data = await adminGetEnrollmentStats();
  return <ChartAreaInteractive data={data ?? []} />;
}

async function RecentCoursesSection() {
  const courses = await adminGetRecentCourses();
  if (!courses) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Recent Courses
          </h2>
          <p className="text-sm text-muted-foreground">
            Your latest created courses
          </p>
        </div>
        <Link
          href="/admin/courses"
          prefetch={true}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View All Courses
          <ArrowRight className="size-4 ml-1.5" />
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 gap-3 text-center">
          <div className="rounded-full bg-muted p-3">
            <BookOpen className="size-6 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold">No courses yet</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Create your first course to see it here
            </p>
          </div>
          <Link
            href="/admin/courses/create"
            className={buttonVariants({ size: "sm" })}
          >
            <Plus className="size-4 mr-1.5" />
            Create Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <AdminCourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </section>
  );
}

// ── Skeleton fallbacks ────────────────────────────────────────────────────────

function SectionCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-[120px] w-full rounded-xl" />
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return <Skeleton className="h-[370px] w-full rounded-xl" />;
}

function RecentCoursesSkeleton() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-8 w-32 rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="overflow-hidden flex flex-col h-full border">
            <Skeleton className="aspect-video w-full rounded-none" />
            <CardContent className="flex flex-col gap-2 flex-1 pt-4 pb-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </CardContent>
            <CardFooter className="flex items-center justify-between pt-2 pb-4 px-4 border-t">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-16" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function AdminIndexPage() {
  return (
    <>
      <Suspense fallback={<SectionCardsSkeleton />}>
        <DashboardStatsSection />
      </Suspense>

      <Suspense fallback={<ChartSkeleton />}>
        <EnrollmentChartSection />
      </Suspense>

      <Suspense fallback={<RecentCoursesSkeleton />}>
        <RecentCoursesSection />
      </Suspense>
    </>
  );
}
