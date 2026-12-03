"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export function PublicFooter() {
  const { data: session } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user);

  return (
    <footer className="border-t border-border bg-[var(--surface)]/60 backdrop-blur-md">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--muted)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--sand)]">
          <span>
            LMS<span className="text-[var(--accent)]">.</span>Studio
          </span>
          <span className="text-[var(--muted)] font-normal">
            — Modern Learning Space
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/courses"
            className="hover:text-[var(--sand)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            Courses
          </Link>
          {isAuthenticated ? (
            <Link
              href="/my-learning"
              className="text-[var(--accent)] hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
            >
              Continue Learning
            </Link>
          ) : (
            <Link
              href="/login"
              className="hover:text-[var(--sand)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
