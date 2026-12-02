import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BookOpen } from "lucide-react";
import { getCourseSidebarData } from "@/app/data/course/get-course-sidebar-data";
import { Skeleton } from "@/components/ui/skeleton";

interface CourseSlugPageProps {
  params: Promise<{ slug: string }>;
}

async function CourseRedirectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseSidebarData(slug);

  const allLessons = course.chapters.flatMap((chapter) => chapter.lessons);
  const firstIncompleteLesson = allLessons.find(
    (lesson) => !lesson.lessonProgress.some((p) => p.completed)
  );
  const targetLesson = firstIncompleteLesson ?? allLessons[0];

  if (targetLesson) {
    redirect(`/dashboard/courses/${slug}/${targetLesson.id}`);
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center gap-3">
      <div className="rounded-full bg-muted p-4">
        <BookOpen className="size-8 text-muted-foreground" />
      </div>
      <h1 className="text-xl font-semibold">No lessons available yet</h1>
      <p className="text-sm text-muted-foreground max-w-sm">
        The instructor hasn&apos;t added lessons to this course yet. Check back
        soon!
      </p>
    </div>
  );
}

export default function CourseSlugPage({ params }: CourseSlugPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 space-y-4">
          <Skeleton className="aspect-video w-full max-w-4xl rounded-xl" />
          <Skeleton className="h-8 w-1/2" />
        </div>
      }
    >
      <CourseRedirectContent params={params} />
    </Suspense>
  );
}
