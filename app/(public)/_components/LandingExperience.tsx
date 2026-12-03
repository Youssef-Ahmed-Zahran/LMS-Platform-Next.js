import Link from "next/link";
import { ArrowRight, Layers, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";
import { HeroKnowledgeJourney } from "./hero/HeroKnowledgeJourney";
import { ActiveCourseStudio } from "./ActiveCourseStudio";
import { TrustSection } from "./TrustSection";

const PILLARS = [
  {
    step: "01",
    title: "Structured Clarity",
    description:
      "Curated chapters and focused lessons designed to guide learners of every background from fundamentals to mastery without noise.",
    icon: Layers,
  },
  {
    step: "02",
    title: "Cinema Studio",
    description:
      "Watch distraction-free HD lessons alongside crisp, structured notes and sequential milestones.",
    icon: Play,
  },
  {
    step: "03",
    title: "Effortless Progress",
    description:
      "Pick up right where you left off across any screen with clear milestone tracking and flexible pacing.",
    icon: Sparkles,
  },
] as const;

export function LandingExperience() {
  return (
    <div className="pt-8 md:pt-12 pb-8">
      {/* ── 3D Knowledge Constellation Hero ─────────────────────────────────── */}
      <HeroKnowledgeJourney />

      {/* ── Three Quiet Pillars (Equal height, baseline-aligned titles & copy) ─ */}
      <section
        aria-label="Core studio pillars"
        className="pt-12 pb-8 md:pt-14 md:pb-10"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <SpatialTiltCard
                key={pillar.step}
                maxTilt={3}
                className="h-full rounded-3xl"
              >
                <div className="h-full rounded-3xl border border-border bg-[var(--surface)] p-7 sm:p-8 card-3d-surface flex flex-col transition-colors hover:border-[var(--accent)]/40">
                  <div className="flex items-center justify-between mb-6 shrink-0">
                    <div className="size-10 rounded-2xl bg-secondary border border-border text-[var(--sand)] flex items-center justify-center">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-medium tracking-wider text-[var(--sand)]">
                      {pillar.step}
                    </span>
                  </div>

                  <h2 className="text-xl font-semibold tracking-tight text-[var(--sand)] leading-snug mb-2.5">
                    {pillar.title}
                  </h2>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </SpatialTiltCard>
            );
          })}
        </div>
      </section>

      {/* ── Public Studio Showcase ──────────────────────────────────────────── */}
      <ActiveCourseStudio />

      {/* ── Trust & Social Proof Section ────────────────────────────────────── */}
      <TrustSection />

      {/* ── Whisper-Clean Closing CTA ───────────────────────────────────────── */}
      <section className="text-center space-y-6 py-16 md:py-20 border-t border-border">
        <span className="inline-block font-mono text-xs uppercase tracking-[0.16em] text-[var(--sand)]">
          LMS.Studio — Modern Learning Space
        </span>
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight max-w-2xl mx-auto text-[var(--sand)] leading-tight">
          Ready to begin your next{" "}
          <span className="font-serif italic font-normal text-[1.08em]">
            chapter?
          </span>
        </h2>
        <p className="text-[var(--muted)] max-w-md mx-auto text-base leading-relaxed">
          Explore the studio catalog and start learning at your own rhythm—built
          for every curious mind.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            href="/courses"
            className={cn(
              buttonVariants({ size: "lg" }),
              "w-full sm:w-auto rounded-full px-8 h-12 font-semibold bg-[var(--lime)] text-[#0C1B1D] hover:bg-[var(--lime)]/90 shadow-[0_8px_28px_-6px_rgba(196,242,94,0.35)]",
            )}
          >
            Explore Courses
            <ArrowRight className="size-4 ml-2" aria-hidden="true" />
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:w-auto rounded-full px-7 h-12 font-medium border-border bg-[var(--surface)]/80 text-[var(--sand)] hover:bg-secondary",
            )}
          >
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
}
