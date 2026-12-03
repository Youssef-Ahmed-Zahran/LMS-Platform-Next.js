import { Suspense } from "react";
import { getCourseSidebarData } from "@/app/data/course/get-course-sidebar-data";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseSidebar } from "./_components/CourseSidebar";
import { CourseMobileSidebar } from "./_components/CourseMobileSidebar";
import { CourseWatchProvider } from "./_components/CourseWatchProvider";

interface CourseWatchLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

function CourseWatchLayoutSkeleton() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <div className="hidden lg:block w-80 shrink-0 border-r p-4 space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-2 w-full" />
        <div className="space-y-3 pt-4">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </div>
      <div className="flex-1 p-6 space-y-6">
        <Skeleton className="aspect-video w-full max-w-4xl rounded-xl" />
        <Skeleton className="h-8 w-1/2" />
      </div>
    </div>
  );
}

async function CourseWatchShell({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseSidebarData(slug);

  return (
    <CourseWatchProvider initialCourse={course}>
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
        <CourseMobileSidebar />

        <div className="hidden lg:block w-80 shrink-0 border-r border-border/70 bg-card/65 backdrop-blur-md">
          <div className="sticky top-20 h-[calc(100vh-5rem)]">
            <CourseSidebar />
          </div>
        </div>

        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </CourseWatchProvider>
  );
}

export default function CourseWatchLayout({
  children,
  params,
}: CourseWatchLayoutProps) {
  return (
    <Suspense fallback={<CourseWatchLayoutSkeleton />}>
      <CourseWatchShell params={params}>{children}</CourseWatchShell>
    </Suspense>
  );
}
