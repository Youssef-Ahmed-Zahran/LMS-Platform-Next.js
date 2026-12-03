import Link from "next/link";
import { ArrowRight, BookOpen, Compass, FileText, Film } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const STUDIO_SPEC_QUADRANTS = [
  {
    index: "01",
    title: "Cinema Viewport",
    subtitle: "Distraction-free HD video",
    icon: Film,
    borderClass: "border-b sm:border-r border-border",
  },
  {
    index: "02",
    title: "Chapter Flow",
    subtitle: "Structured lesson sequence",
    icon: BookOpen,
    borderClass: "border-b border-border",
  },
  {
    index: "03",
    title: "Studio Notes",
    subtitle: "Clear takeaways in reach",
    icon: FileText,
    borderClass: "border-b sm:border-b-0 sm:border-r border-border",
  },
  {
    index: "04",
    title: "Calm Pacing",
    subtitle: "Steady progress, any screen",
    icon: Compass,
    borderClass: "",
  },
] as const;

export function ActiveCourseStudio() {
  return (
    <section
      aria-labelledby="studio-showcase-heading"
      className="pt-8 pb-16 md:pt-10 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
    >
      {/* Static Symmetric Studio Architecture Showcase */}
      <div className="lg:col-span-6">
        <div className="relative rounded-3xl border border-border bg-[var(--surface)] p-6 sm:p-8 card-3d-surface overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 spatial-grid opacity-45"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(196, 242, 94, 0.08) 0%, rgba(35, 96, 98, 0.16) 44%, transparent 74%)",
            }}
          />

          <div className="relative space-y-5">
            {/* Symmetric Header Strip */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--sand)]">
                LMS.Studio
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                Studio Architecture
              </span>
            </div>

            {/* Symmetric 2x2 Quadrant Blueprint */}
            <div className="relative rounded-2xl border border-border bg-secondary/45 backdrop-blur-xs overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2">
                {STUDIO_SPEC_QUADRANTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.index}
                      className={cn(
                        "p-5 sm:p-6 flex flex-col justify-between gap-6",
                        item.borderClass,
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-medium tracking-wider text-[var(--muted)]">
                          {item.index}
                        </span>
                        <div className="size-8 rounded-xl border border-border bg-[var(--surface)] text-[var(--accent)] flex items-center justify-center">
                          <Icon className="size-4" aria-hidden="true" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold tracking-tight text-[var(--sand)]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[var(--muted)] leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Precision Center Node */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 size-7 rounded-full border border-[var(--accent)]/45 bg-[var(--surface)] items-center justify-center shadow-xs"
              >
                <span className="size-2 rounded-full bg-[var(--accent)]" />
              </div>
            </div>

            {/* Symmetric Footer Spec Row */}
            <div className="grid grid-cols-3 items-center pt-1 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="text-left text-[var(--muted)]">HD Video</span>
              <span className="text-center text-[var(--accent)]">Chapters</span>
              <span className="text-right text-[var(--muted)]">Notes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Copy Column — Browse Catalog CTA */}
      <div className="lg:col-span-6 space-y-6 text-center lg:text-left lg:pl-2">
        <span className="inline-block font-mono text-xs uppercase tracking-[0.16em] text-[var(--sand)]">
          The Experience
        </span>
        <h2
          id="studio-showcase-heading"
          className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-[var(--sand)]"
        >
          Designed so nothing stands between you and{" "}
          <span className="font-serif italic font-normal text-[1.08em]">
            mastery.
          </span>
        </h2>
        <p className="text-[var(--muted)] leading-relaxed max-w-xl mx-auto lg:mx-0">
          From first-time learners to seasoned practitioners, every studio room
          keeps video lessons, chapter structure, and clear notes effortlessly
          within reach.
        </p>
        <div className="pt-1 flex items-center justify-center lg:justify-start">
          <Link
            href="/courses"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-full px-7 h-11 font-medium border-border bg-[var(--surface)]/80 text-[var(--sand)] hover:bg-secondary focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
            )}
          >
            Browse Catalog
            <ArrowRight className="size-4 ml-2" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
