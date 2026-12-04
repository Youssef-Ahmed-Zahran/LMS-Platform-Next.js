import { Suspense } from "react";
import { adminGetCategoriesWithCounts } from "@/app/data/course/get-categories";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoriesManager } from "./_components/CategoriesManager";

function CategoriesSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <Skeleton className="h-56 rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}

async function CategoriesContent() {
  const categories = await adminGetCategoriesWithCounts();
  if (!categories) return null;
  return <CategoriesManager initialCategories={categories} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Categories</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Add and manage course categories across the platform
        </p>
      </div>

      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}
