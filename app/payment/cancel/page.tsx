import Link from "next/link";
import { XCircle } from "lucide-react";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { SpatialTiltCard } from "@/components/ui/spatial-tilt-card";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4">
      <AmbientBackdrop />
      <SpatialTiltCard maxTilt={4} className="w-full max-w-md rounded-3xl">
        <div className="glass-surface rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-2xl bg-destructive/12 border border-destructive/25 p-4 text-destructive">
              <XCircle className="size-10" />
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-3xl font-bold tracking-tight">
                Payment Cancelled
              </h1>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Your payment was cancelled and you have not been charged. You
                can try again whenever you&apos;re ready.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              size="lg"
              className="flex-1 rounded-xl"
              nativeButton={false}
              render={<Link href="/courses" />}
            >
              Back to Courses
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1 rounded-xl"
              nativeButton={false}
              render={<Link href="/" />}
            >
              Go Home
            </Button>
          </div>
        </div>
      </SpatialTiltCard>
    </main>
  );
}
