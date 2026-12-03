import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { KnowledgeConstellationJourney } from "../constellation/KnowledgeConstellationJourney";

const CARDINAL_PILLS = [
  {
    label: "Foundations",
    positionClass: "top-3 left-1/2 -translate-x-1/2",
  },
  {
    label: "Structure",
    positionClass: "right-1 top-1/2 -translate-y-1/2",
  },
  {
    label: "Mastery",
    positionClass: "bottom-3 left-1/2 -translate-x-1/2",
  },
  {
    label: "Focus",
    positionClass: "left-1 top-1/2 -translate-y-1/2",
  },
] as const;

const ORBITAL_NODES = [
  { cx: 279.2, cy: 120.8 },
  { cx: 279.2, cy: 279.2 },
  { cx: 120.8, cy: 279.2 },
  { cx: 120.8, cy: 120.8 },
] as const;

export function HeroKnowledgeJourney() {
  return (
    <div className="w-full">
      {/* ── Section 1: Symmetric 50/50 Public Hero ──────────────────────────── */}
      <section
        aria-label="Hero"
        className="pt-8 pb-4 md:pt-12 md:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
      >
        <div className="lg:col-span-6 space-y-6 text-left">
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

        {/* Static Right-Side Orbital Knowledge Seal */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="relative w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[420px] aspect-square flex items-center justify-center select-none"
          >
            {/* Ambient radial glow */}
            <div
              className="pointer-events-none absolute inset-6 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(196, 242, 94, 0.14) 0%, rgba(35, 96, 98, 0.22) 45%, transparent 72%)",
              }}
            />

            {/* Precision Geometric Orbital Diagram */}
            <svg
              viewBox="0 0 400 400"
              fill="none"
              className="relative w-full h-full text-[var(--sand)]"
            >
              {/* Cardinal & diagonal crosshairs */}
              <line
                x1="200"
                y1="26"
                x2="200"
                y2="374"
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
              <line
                x1="26"
                y1="200"
                x2="374"
                y2="200"
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
              <line
                x1="78"
                y1="78"
                x2="322"
                y2="322"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth="1"
              />
              <line
                x1="322"
                y1="78"
                x2="78"
                y2="322"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth="1"
              />

              {/* Outer dashed orbit */}
              <circle
                cx="200"
                cy="200"
                r="152"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1"
                strokeDasharray="3 6"
              />

              {/* Middle structural ring */}
              <circle
                cx="200"
                cy="200"
                r="112"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeWidth="1"
              />

              {/* Inner accent ring */}
              <circle
                cx="200"
                cy="200"
                r="74"
                stroke="var(--accent)"
                strokeOpacity="0.38"
                strokeWidth="1"
              />

              {/* 4 symmetric diagonal orbital nodes */}
              {ORBITAL_NODES.map((node, index) => (
                <g key={index}>
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="8"
                    fill="var(--surface)"
                    stroke="var(--accent)"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="3"
                    fill="var(--accent)"
                  />
                </g>
              ))}
            </svg>

            {/* 4 symmetric cardinal labels */}
            {CARDINAL_PILLS.map((pill) => (
              <span
                key={pill.label}
                className={cn(
                  "absolute rounded-full border border-border bg-[var(--surface)]/95 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] shadow-xs backdrop-blur-xs",
                  pill.positionClass,
                )}
              >
                {pill.label}
              </span>
            ))}

            {/* Sculpted Center Studio Seal */}
            <div className="absolute size-28 sm:size-32 rounded-full border border-[var(--accent)]/40 bg-[var(--surface)]/95 card-3d-surface flex flex-col items-center justify-center gap-1 text-center backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[var(--accent)] mb-0.5" />
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">
                LMS.Studio
              </span>
              <span className="font-serif italic text-xl sm:text-2xl leading-none text-[var(--sand)]">
                clarity
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: Knowledge Constellation 3D Brand Showcase ────────── */}
      <KnowledgeConstellationJourney />
    </div>
  );
}
