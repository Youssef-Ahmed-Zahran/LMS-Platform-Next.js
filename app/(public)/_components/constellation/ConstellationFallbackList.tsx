import { Sparkles } from "lucide-react";
import type { ConstellationChapter } from "./types";

interface ConstellationFallbackListProps {
  chapters: ConstellationChapter[];
}

export function ConstellationFallbackList({
  chapters,
}: ConstellationFallbackListProps) {
  return (
    <section
      aria-label="LMS.Studio Knowledge Constellation Pillars"
      className="mt-10 rounded-3xl border border-border bg-[#07100F] p-6 sm:p-8 lg:p-10 text-[#EDE6D6]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EDE6D6]/20 bg-[#0F2120] px-3.5 py-1">
            <Sparkles className="size-3.5 text-[#C4F25E]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#EDE6D6]/85">
              LMS.Studio · Built for Every Generation
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Knowledge{" "}
            <span className="font-serif italic font-normal text-[#C4F25E]">
              Constellation.
            </span>
          </h2>
        </div>
        <p className="text-sm text-[#EDE6D6]/70 max-w-md">
          Six core studio principles designed to empower curious minds across
          every age and discipline.
        </p>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {chapters.map((chapter, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          return (
            <li
              key={chapter.id}
              className="rounded-2xl border border-[#EDE6D6]/14 bg-[#0B1716] p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[#C4F25E]/50"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#C4F25E]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C4F25E]">
                    PILLAR {num}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#EDE6D6]/60">
                    {chapter.duration}
                  </span>
                </div>

                <h3 className="font-serif text-2xl leading-tight text-[#EDE6D6]">
                  {chapter.title}
                </h3>
                <p className="text-xs text-[#EDE6D6]/70 leading-relaxed">
                  {chapter.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {chapter.lessons.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-full border border-[#EDE6D6]/14 bg-[#07100F] px-2.5 py-0.5 text-[11px] text-[#EDE6D6]/75"
                  >
                    {item.title}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
