import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Settings as SettingsIcon } from "lucide-react";
import Navbar from "@/app/(public)/_components/Navbar";
import { getCachedUser } from "@/app/data/user/require-user";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { buttonVariants } from "@/components/ui/button";
import { SettingsView } from "./_components/SettingsView";

async function SettingsContent() {
  const sessionUser = await getCachedUser();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <SettingsIcon className="size-6" />
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your appearance preferences and active session.
          </p>
        </div>

        <Link
          href="/profile"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="mr-2 size-4" />
          Profile
        </Link>
      </div>

      <SettingsView email={sessionUser.email} />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackdrop variant="subtle" />
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl px-4 py-14 text-sm text-muted-foreground">
              Loading settings...
            </div>
          }
        >
          <SettingsContent />
        </Suspense>
      </main>
    </div>
  );
}
