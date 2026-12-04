import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getCategories } from "@/app/data/course/get-categories";
import { CourseForm } from "@/app/admin/courses/_components/CourseForm";

async function CreateCourseFormLoader() {
  const categories = await getCategories();
  return <CourseForm categories={categories.map((c) => c.name)} />;
}

export default function CourseCreationPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/courses"
          className={buttonVariants({
            variant: "outline",
            size: "icon",
          })}
        >
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="text-2xl font-bold">Create a course</h1>
      </div>

      <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-xl" />}>
        <CreateCourseFormLoader />
      </Suspense>
    </div>
  );
}
