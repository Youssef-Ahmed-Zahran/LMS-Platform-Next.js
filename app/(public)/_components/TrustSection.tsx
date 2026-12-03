import { Star } from "lucide-react";
import {
  LANDING_INSTRUCTORS,
  LANDING_STATS_LIST,
  LANDING_TESTIMONIALS,
} from "../_config/landing-stats";

export function TrustSection() {
  return (
    <section
      aria-labelledby="trust-heading"
      className="py-16 md:py-20 border-t border-border"
    >
      <div className="space-y-12">
        {/* Section Header + Instructor Avatars */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <span className="inline-block font-mono text-xs uppercase tracking-[0.16em] text-[var(--sand)]">
              LMS.Studio Community
            </span>
            <h2
              id="trust-heading"
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--sand)] leading-tight"
            >
              Built for curious minds who value{" "}
              <span className="font-serif italic font-normal text-[1.08em]">
                depth.
              </span>
            </h2>
          </div>

          {/* Instructor Avatars Strip */}
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-[var(--surface)]/85 px-4 py-3">
            <div className="flex -space-x-2.5" aria-label="Featured instructors">
              {LANDING_INSTRUCTORS.map((instructor) => (
                <div
                  key={instructor.name}
                  title={`${instructor.name} — ${instructor.role}`}
                  className={`size-9 rounded-full border-2 border-[var(--bg)] ${instructor.accentBg} flex items-center justify-center font-mono text-xs font-semibold text-[#EDE6D6]`}
                >
                  {instructor.initials}
                </div>
              ))}
            </div>
            <div className="text-xs">
              <p className="font-medium text-[var(--sand)]">
                Led by practitioners
              </p>
              <p className="text-[var(--muted)]">
                Real-world builders & educators
              </p>
            </div>
          </div>
        </div>

        {/* Data-Driven Stats Row from landing-stats.ts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-stretch">
          {LANDING_STATS_LIST.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl border border-border bg-[var(--surface)] p-6 flex flex-col justify-between gap-2"
            >
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
                {stat.label}
              </span>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--sand)] tabular-nums">
                  {stat.value}
                </span>
                {stat.id === "rating" && (
                  <Star
                    className="size-4 text-[var(--accent)] fill-current"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 3 Testimonials (Equal Height Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {LANDING_TESTIMONIALS.map((item) => (
            <figure
              key={item.author}
              className="h-full rounded-3xl border border-border bg-[var(--surface)] p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--sand)] truncate">
                    {item.course}
                  </span>
                  <div
                    className="flex items-center gap-0.5 text-[var(--accent)] shrink-0"
                    aria-label="5 out of 5 stars"
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="size-3 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <blockquote className="text-sm text-[var(--sand)] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="flex items-center gap-3 pt-4 border-t border-border">
                <div className="size-9 rounded-full bg-[#1B3A3D] border border-border flex items-center justify-center font-mono text-xs font-semibold text-[#EDE6D6] shrink-0">
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--sand)] truncate">
                    {item.author}
                  </p>
                  <p className="text-xs text-[var(--muted)] truncate">
                    {item.role}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
