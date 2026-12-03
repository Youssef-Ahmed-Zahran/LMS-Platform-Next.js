import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { KnowledgeConstellationJourney } from "../constellation/KnowledgeConstellationJourney";

export function HeroKnowledgeJourney() {
  return (
    <div className="w-full">
      {/* ── Section 1: Left-Aligned Public Hero ─────────────────────────────── */}
      <section aria-label="Hero" className="pt-8 pb-4 md:pt-12 md:pb-4">
        <div className="max-w-[720px] space-y-6 text-left">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-[var(--surface)]/90 px-4 py-1.5 backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[var(--accent)]" />
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--sand)]">
              LMS.Studio — Modern Learning Space
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[4rem] font-semibold tracking-tight leading-[1.04] text-[var(--sand)]">
            Learn deeply.
            <br />
            Build with{" "}
            <span className="font-serif italic font-normal text-[1.12em] tracking-normal text-[var(--sand)]">
              clarity.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--muted)] max-w-xl leading-relaxed">
            A calm, structured learning studio crafted for curious minds of all
            ages. Follow clear chapters, watch distraction-free lessons, and
            grow skills that last.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
            <Link
              href="/courses"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-full px-7 h-12 text-sm font-semibold bg-[var(--lime)] text-[#0C1B1D] hover:bg-[var(--lime)]/90 shadow-[0_8px_28px_-6px_rgba(196,242,94,0.35)] transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
              )}
            >
              <Compass className="size-4 mr-2" />
              Explore Courses
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "rounded-full px-6 h-12 text-sm font-medium border-border bg-[var(--surface)]/80 text-[var(--sand)] hover:bg-secondary",
              )}
            >
              Get Started
              <ArrowRight className="size-4 ml-1.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Section 2: Knowledge Constellation 3D Brand Showcase ────────── */}
      <KnowledgeConstellationJourney />
    </div>
  );
}
