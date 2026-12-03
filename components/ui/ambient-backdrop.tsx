import { cn } from "@/lib/utils";

interface AmbientBackdropProps {
  className?: string;
  variant?: "default" | "subtle";
}

/**
 * Adaptive studio backdrop with soft radial teal glows, architectural grid,
 * and a subtle film-grain noise overlay tuned for both Light and Dark themes.
 */
export function AmbientBackdrop({
  className,
  variant = "default",
}: AmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg)]",
        className,
      )}
    >
      {/* Subtle architectural perspective grid */}
      <div
        className={cn(
          "absolute inset-0 spatial-grid",
          variant === "subtle" ? "opacity-25" : "opacity-40",
        )}
        style={{
          maskImage:
            "radial-gradient(ellipse 80% 65% at 50% 15%, black 25%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 65% at 50% 15%, black 25%, transparent 100%)",
        }}
      />

      {/* Primary radial teal glow (top center-right) */}
      <div
        className={cn(
          "absolute -top-40 left-1/2 -translate-x-1/2 h-[540px] w-[900px] rounded-full blur-[130px]",
          variant === "subtle" ? "opacity-15 dark:opacity-30" : "opacity-25 dark:opacity-55",
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(35, 96, 98, 0.42) 0%, rgba(19, 54, 57, 0.16) 55%, transparent 75%)",
        }}
      />

      {/* Secondary teal atmosphere (mid right) */}
      <div
        className={cn(
          "absolute top-[30%] -right-32 h-[420px] w-[420px] rounded-full blur-[120px]",
          variant === "subtle" ? "opacity-12 dark:opacity-25" : "opacity-20 dark:opacity-45",
        )}
        style={{
          background:
            "radial-gradient(circle, rgba(28, 78, 80, 0.4) 0%, transparent 70%)",
        }}
      />

      {/* Bottom-left soft teal depth glow */}
      <div
        className="absolute -bottom-36 -left-24 h-[380px] w-[380px] rounded-full blur-[120px] opacity-20 dark:opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(24, 68, 71, 0.45) 0%, transparent 70%)",
        }}
      />

      {/* Subtle film-grain / noise overlay */}
      <div className="absolute inset-0 film-grain opacity-[0.03] dark:opacity-[0.045] mix-blend-overlay" />
    </div>
  );
}
