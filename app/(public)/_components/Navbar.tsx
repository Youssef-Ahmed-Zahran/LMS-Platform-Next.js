"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Play, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { BrandLogo } from "@/components/icons";
import { UserDropdown } from "./UserDropdown";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/my-learning", label: "My Learning" },
];

function isNavLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/my-learning") {
    return (
      pathname.startsWith("/my-learning") ||
      pathname.startsWith("/dashboard/courses")
    );
  }
  return pathname.startsWith(href);
}

function NavLinks({ isAuthenticated }: { isAuthenticated: boolean }) {
  const pathname = usePathname();
  const visibleLinks = isAuthenticated
    ? NAV_LINKS
    : NAV_LINKS.filter((link) => link.href !== "/my-learning");

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden md:flex items-center gap-1 rounded-xl bg-[var(--surface)]/80 p-1 border border-border"
    >
      {visibleLinks.map((link) => {
        const isActive = isNavLinkActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
              isActive
                ? "bg-secondary text-foreground border border-border shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function NavLinksFallback() {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden md:flex items-center gap-1 rounded-xl bg-[var(--surface)]/80 p-1 border border-border"
    >
      {NAV_LINKS.slice(0, 2).map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileNavDrawer({
  isAuthenticated,
  open,
  onClose,
}: {
  isAuthenticated: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  if (!open) return null;

  const visibleLinks = isAuthenticated
    ? NAV_LINKS
    : NAV_LINKS.filter((l) => l.href !== "/my-learning");

  return (
    <nav
      id="mobile-nav-menu"
      aria-label="Mobile navigation"
      className="md:hidden border-t border-border bg-[var(--bg)]/95 backdrop-blur-xl px-4 py-3 flex flex-col gap-1.5"
    >
      {visibleLinks.map((link) => {
        const isActive = isNavLinkActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            className={cn(
              "px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              isActive
                ? "bg-[var(--lime)]/25 text-foreground font-semibold"
                : "text-foreground hover:bg-secondary",
            )}
          >
            {link.label}
          </Link>
        );
      })}
      {!isAuthenticated ? (
        <div className="pt-1 flex flex-col gap-1.5">
          <Link
            href="/login"
            onClick={onClose}
            className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-secondary"
          >
            Sign In
          </Link>
          <Link
            href="/courses"
            onClick={onClose}
            className="px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--lime)] text-[#0C1B1D] text-center inline-flex items-center justify-center gap-1.5"
          >
            Explore Courses
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <Link
          href="/my-learning"
          onClick={onClose}
          className="px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--lime)] text-[#0C1B1D] text-center"
        >
          Continue Learning
        </Link>
      )}
    </nav>
  );
}

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const isAuthenticated = Boolean(session?.user);

  return (
    <header className="sticky top-0 z-[60] w-full bg-[var(--bg)]/95 backdrop-blur-xl border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <BrandLogo className="size-9 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-semibold text-base tracking-tight text-foreground">
            LMS<span className="text-[var(--accent)]">.</span>Studio
          </span>
        </Link>

        {/* Navigation links wrapped in Suspense for Cache Components */}
        <React.Suspense fallback={<NavLinksFallback />}>
          <NavLinks isAuthenticated={isAuthenticated} />
        </React.Suspense>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ThemeToggle />

          {isPending ? (
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="hidden md:inline-block h-4 w-24 rounded" />
            </div>
          ) : session?.user ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/my-learning"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "hidden sm:inline-flex rounded-full px-4 bg-[var(--lime)] text-[#0C1B1D] font-semibold hover:bg-[var(--lime)]/90 focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                )}
              >
                <Play
                  className="size-3.5 mr-1.5 fill-current"
                  aria-hidden="true"
                />
                Continue Learning
              </Link>
              <UserDropdown
                user={session.user}
                isAdmin={session.user.role === "admin"}
              />
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "rounded-full px-4 text-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                )}
              >
                Sign In
              </Link>
              <Link
                href="/courses"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "rounded-full px-4 bg-[var(--lime)] text-[#0C1B1D] font-semibold hover:bg-[var(--lime)]/90 focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                )}
              >
                Explore Courses
                <ArrowRight className="size-3.5 ml-1" aria-hidden="true" />
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="md:hidden shrink-0 inline-flex items-center justify-center size-9 rounded-xl border border-border bg-[var(--surface)] text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {mobileMenuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer wrapped in Suspense because it reads usePathname() */}
      <React.Suspense fallback={null}>
        <MobileNavDrawer
          isAuthenticated={isAuthenticated}
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />
      </React.Suspense>
    </header>
  );
}
