export const instant = false;

import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";

export default async function AuthLayout({ children }: React.PropsWithChildren) {
  const reqHeaders = await headers();
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: reqHeaders,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("[AuthLayout] Failed to retrieve session:", error);
  }

  if (session) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center p-4 sm:p-6">
      <AmbientBackdrop />

      <Link
        href="/"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "absolute left-4 top-4 sm:left-6 sm:top-6 rounded-xl glass-surface",
        )}
      >
        <ArrowLeft className="size-4 mr-1.5" />
        Back to Studio
      </Link>

      <div className="flex w-full max-w-md flex-col gap-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 self-center font-display text-lg font-bold tracking-tight"
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/25 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/logo.png"
              alt="logo"
              width={32}
              height={32}
              className="size-7 object-contain"
            />
          </div>
          <span>
            LMS<span className="text-primary">.</span>Studio
          </span>
        </Link>

        {children}

        <div className="text-balance text-center text-xs text-muted-foreground">
          By clicking continue, you agree to our{" "}
          <span className="font-medium underline underline-offset-4 hover:text-primary cursor-pointer">
            Terms
          </span>{" "}
          and{" "}
          <span className="font-medium underline underline-offset-4 hover:text-primary cursor-pointer">
            Privacy Policy
          </span>
        </div>
      </div>
    </main>
  );
}
