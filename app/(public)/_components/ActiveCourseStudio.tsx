import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";

const STUDIO_MODULES = [
  {
    id: "studio-1",
    title: "01. Guided Foundations",
    state: "done" as const,
  },
  {
    id: "studio-2",
    title: "02. Interactive Cinema Studio",
    state: "active" as const,
  },
  {
    id: "studio-3",
    title: "03. Real-World Projects",
    state: "next" as const,
  },
];

export function ActiveCourseStudio() {
  return (
    <section
      aria-labelledby="studio-showcase-heading"
      className="pt-8 pb-16 md:pt-10 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
    >
      <div className="lg:col-span-7">
        <SpatialTiltCard maxTilt={3.5} className="rounded-3xl">
          <div className="rounded-3xl border border-border bg-[var(--surface)] p-6 sm:p-8 card-3d-surface space-y-6">
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="size-2.5 rounded-full bg-[var(--accent)]" />
                <span className="font-mono text-xs text-[var(--sand)]">
                  LMS.Studio Workspace
                </span>
              </div>
              <span className="rounded-full bg-[var(--lime)]/20 border border-[var(--accent)]/35 px-3 py-1 font-mono text-xs font-medium text-[var(--accent)]">
                Built for Every Age
              </span>
            </div>

            {/* Video Stage + Module Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 items-center">
              <Link
                href="/courses"
                aria-label="Explore courses in the LMS.Studio catalog"
                className="group sm:col-span-3 aspect-video rounded-2xl bg-[#0F2123] border border-[rgba(237,230,214,0.12)] flex flex-col items-center justify-center gap-3 p-4 relative overflow-hidden transition-colors hover:border-[#C4F25E]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 spatial-grid opacity-55"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 45%, rgba(35, 96, 98, 0.32) 0%, transparent 72%)",
                  }}
                />
                <span className="relative size-12 rounded-full bg-[var(--lime)] text-[#0C1B1D] flex items-center justify-center shadow-[0_6px_22px_-4px_rgba(196,242,94,0.45)] transition-transform duration-300 group-hover:scale-105">
                  <Play className="size-4 fill-current ml-0.5" aria-hidden="true" />
                </span>
                <span className="relative font-mono text-xs text-[#EDE6D6]">
                  Distraction-Free HD Player
                </span>
              </Link>

              <div className="sm:col-span-2 space-y-2.5">
                {STUDIO_MODULES.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 flex items-center gap-2.5 text-xs font-medium",
                      item.state === "active"
                        ? "border-[var(--accent)]/40 bg-[var(--lime)]/15 text-[var(--sand)]"
                        : "border-border bg-secondary/60 text-[var(--muted)]",
                    )}
                  >
                    {item.state === "done" && (
                      <CheckCircle2
                        className="size-3.5 shrink-0 text-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                    {item.state === "active" && (
                      <Play
                        className="size-3.5 shrink-0 text-[var(--accent)] fill-current"
                        aria-hidden="true"
                      />
                    )}
                    {item.state === "next" && (
                      <Circle
                        className="size-3.5 shrink-0 text-[var(--muted)]/70"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Experience Bar */}
            <div className="pt-2 border-t border-border space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--sand)] truncate">
                  Structured Chapters · Notes · Milestones
                </span>
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-[var(--muted)]">Web · Tablet · Mobile</span>
                  <span className="text-[var(--accent)] font-semibold">
                    Sync
                  </span>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="h-2 w-full rounded-full bg-secondary border border-border overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-[var(--lime)]"
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
        </SpatialTiltCard>
      </div>

      {/* Editorial Copy Column — Browse Catalog CTA */}
      <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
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
        <p className="text-[var(--muted)] leading-relaxed">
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
