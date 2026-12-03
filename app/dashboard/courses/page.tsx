import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";
import { getEnrolledCourses } from "@/app/data/user/get-enrolled-courses";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EnrolledCourseCard } from "./_components/EnrolledCourseCard";

function EnrolledCoursesSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="overflow-hidden flex flex-col h-full border">
          <Skeleton className="aspect-video w-full rounded-none" />
          <CardContent className="flex flex-col gap-2.5 flex-1 pt-4 pb-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-2 w-full mt-2" />
          </CardContent>
          <CardFooter className="pt-2 pb-4 px-4 border-t">
            <Skeleton className="h-9 w-full rounded-md" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

async function EnrolledCoursesList() {
  const courses = await getEnrolledCourses();

  if (courses.length === 0) {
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course, index) => (
        <EnrolledCourseCard
          key={course.id}
          course={course}
          priority={index === 0}
        />
      ))}
    </div>
  );
}

export default function EnrolledCoursesPage() {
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

      <Suspense fallback={<EnrolledCoursesSkeleton />}>
        <EnrolledCoursesList />
      </Suspense>
    </div>
  );
}
