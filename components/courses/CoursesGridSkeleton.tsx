import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface CoursesGridSkeletonProps {
  count?: number;
}

export function CoursesGridSkeleton({ count = 6 }: CoursesGridSkeletonProps) {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="overflow-hidden flex flex-col h-full border">
            <Skeleton className="aspect-video w-full rounded-none" />
            <CardContent className="flex flex-col gap-2.5 flex-1 pt-4 pb-3">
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
    </div>
  );
}
