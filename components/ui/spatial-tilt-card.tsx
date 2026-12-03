"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SpatialTiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max tilt angle in degrees (default: 6) */
  maxTilt?: number;
  /** Whether to render the subtle radial specular glare (default: true) */
  glare?: boolean;
}

/**
 * Lightweight, zero-dependency 3D perspective tilt card.
 * Updates CSS custom properties directly on the DOM node to avoid React re-renders,
 * keeping pointer tracking at 60fps with negligible bundle impact.
 */
export function SpatialTiltCard({
  children,
  className,
  maxTilt = 6,
  glare = true,
  ...props
}: SpatialTiltCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef<number | null>(null);

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = cardRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - y) * (maxTilt * 2);

      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        el.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
        el.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
        el.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-opacity", "1");
      });
    },
    [maxTilt],
  );

  const handlePointerLeave = React.useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
    el.style.setProperty("--glare-opacity", "0");
  }, []);

  React.useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--tilt-x": "0deg",
          "--tilt-y": "0deg",
          "--glare-x": "50%",
          "--glare-y": "50%",
          "--glare-opacity": "0",
          transform:
            "perspective(1000px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y))",
        } as React.CSSProperties
      }
      className={cn(
        "relative will-change-transform transition-transform duration-300 ease-out motion-reduce:transform-none!",
        className,
      )}
      {...props}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 motion-reduce:hidden"
          style={{
            opacity: "var(--glare-opacity)",
            background:
              "radial-gradient(420px circle at var(--glare-x) var(--glare-y), rgba(237, 230, 214, 0.06), transparent 60%)",
          }}
        />
      )}
    </div>
  );
}
