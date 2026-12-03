import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";
import { Clock, BookOpen, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { PublicCourse } from "@/app/data/course/get-all-courses";
import { cn } from "@/lib/utils";

const levelConfig = {
  BEGINNER: {
    label: "Beginner",
    color: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  INTERMEDIATE: {
    label: "Intermediate",
    color: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  ADVANCED: {
    label: "Advanced",
    color: "text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
  },
};

interface PublicCourseCardProps {
  course: PublicCourse;
  priority?: boolean;
}

export function PublicCourseCard({
  course,
  priority = false,
}: PublicCourseCardProps) {
  const levelInfo =
    levelConfig[course.level as keyof typeof levelConfig] ??
    levelConfig.BEGINNER;

  return (
    <Link
      href={`/courses/${course.slug}`}
      prefetch={true}
      className="group block h-full"
    >
      <SpatialTiltCard maxTilt={5} className="h-full rounded-2xl">
        <Card className="overflow-hidden flex flex-col h-full rounded-2xl border border-border/80 bg-card/90 backdrop-blur-sm shadow-sm transition-all duration-300 group-hover:shadow-xl group-hover:border-primary/45">
          {/* Thumbnail */}
          <div className="relative aspect-video overflow-hidden bg-muted">
            <Image
              src={course.imageUrl || "/placeholder.png"}
              alt={course.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

            {/* Floating Category Pill */}
            <div className="absolute top-3 left-3">
              <Badge
                variant="secondary"
                className="rounded-lg bg-background/85 backdrop-blur-md text-foreground border border-white/15 text-[11px] font-semibold shadow-sm capitalize"
              >
                {course.category}
              </Badge>
            </div>

            {/* Floating Price Pill */}
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center rounded-lg bg-primary text-primary-foreground px-2.5 py-1 font-mono text-xs font-bold shadow-md">
                {course.price === 0 ? "FREE" : `$${course.price.toFixed(0)}`}
              </span>
            </div>
          </div>

          {/* Body */}
          <CardContent className="flex flex-col gap-2.5 flex-1 pt-5 pb-3 px-5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-semibold text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                {course.title}
              </h3>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 -translate-x-1 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-primary" />
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {course.smallDescription}
            </p>
          </CardContent>

          {/* Footer */}
          <CardFooter className="flex items-center justify-between pt-3 pb-4 px-5 border-t border-border/60 bg-muted/25">
            <div className="flex items-center gap-3.5 text-xs text-muted-foreground font-mono">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-primary/80" />
                {course.duration}h
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="size-3.5 text-primary/80" />
                {course._count.chapters}{" "}
                {course._count.chapters === 1 ? "ch" : "chs"}
              </span>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-medium",
                levelInfo.color,
              )}
            >
              <span className={cn("size-1.5 rounded-full", levelInfo.dot)} />
              {levelInfo.label}
            </span>
          </CardFooter>
        </Card>
      </SpatialTiltCard>
    </Link>
  );
}
