import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getLessonContent } from "@/app/data/course/get-lesson-content";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseLessonPlayer } from "./_components/CourseLessonPlayer";

interface LessonPageProps {
  params: Promise<{ slug: string; lessonId: string }>;
}

function LessonContentSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-9 w-2/3" />
      </div>
      <Skeleton className="aspect-video w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
    </div>
  );
}

async function LessonContent({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const lesson = await getLessonContent(lessonId);

  if (lesson.chapter.course.slug !== slug) {
    notFound();
  }

  return <CourseLessonPlayer lesson={lesson} />;
}

export default function LessonPage({ params }: LessonPageProps) {
  return (
    <Suspense fallback={<LessonContentSkeleton />}>
      <LessonContent params={params} />
    </Suspense>
  );
}
