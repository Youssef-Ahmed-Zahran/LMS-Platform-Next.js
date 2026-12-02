import "server-only";

import { auth } from "@/lib/auth";
import { cacheLife } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

/**
 * requireUser — Server-side session guard (live, uncached).
 *
 * Returns the authenticated session user or redirects to /login.
 * Use in Server Actions that mutate data and need a fresh session check.
 */
export const requireUser = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return session.user;
});

/**
 * getCachedUser — Browser-cached session guard for Server Components.
 *
 * Uses `"use cache: private"` so Next.js Cache Components can prefetch and
 * reuse authenticated routes across client navigations without flashing
 * Suspense skeletons. Never stored on the server.
 */
export async function getCachedUser() {
  "use cache: private";
  cacheLife("minutes");

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return session.user;
}
