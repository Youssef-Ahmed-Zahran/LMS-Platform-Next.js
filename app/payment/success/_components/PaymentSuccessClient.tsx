"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";
import { Button } from "@/components/ui/button";
import { useConfetti } from "@/hooks/use-confetti";

export function PaymentSuccessClient() {
  const { triggerConfetti } = useConfetti();

  useEffect(() => {
    triggerConfetti();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4">
      <AmbientBackdrop />
      <SpatialTiltCard maxTilt={4} className="w-full max-w-md rounded-3xl">
        <div className="glass-surface rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/25 p-4 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-10" />
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-3xl font-bold tracking-tight">
                Payment Successful
              </h1>
              <p className="text-muted-foreground text-sm leading-relaxed">
                You&apos;re now enrolled! Your course access has been activated.
                Start learning right away.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              size="lg"
              className="flex-1 rounded-xl"
              nativeButton={false}
              render={<Link href="/dashboard/courses" />}
            >
              Go to My Courses
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1 rounded-xl"
              nativeButton={false}
              render={<Link href="/courses" />}
            >
              Browse More
            </Button>
          </div>
        </div>
      </SpatialTiltCard>
    </main>
  );
}
