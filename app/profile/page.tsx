import Link from "next/link";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { BookOpen, Mail, ShieldCheck, User as UserIcon } from "lucide-react";
import Navbar from "@/app/(public)/_components/Navbar";
import { getCachedUser } from "@/app/data/user/require-user";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { ProfileForm } from "./_components/ProfileForm";

async function getProfileStats(userId: string) {
  "use cache";
  cacheLife("minutes");

  const [enrollmentCount, completedLessonsCount] = await Promise.all([
    prisma.enrollment.count({
      where: { userId, status: "ACTIVE" },
    }),
    prisma.lessonProgress.count({
      where: { userId, completed: true },
    }),
  ]);

  return { enrollmentCount, completedLessonsCount };
}

async function ProfileContent() {
  const sessionUser = await getCachedUser();
  const { enrollmentCount, completedLessonsCount } = await getProfileStats(
    sessionUser.id,
  );

  const initials = (sessionUser.name || sessionUser.email || "U")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="size-16 border border-border">
            <AvatarImage
              src={sessionUser.image ?? undefined}
              alt={sessionUser.name ?? "User avatar"}
            />
            <AvatarFallback className="text-lg font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                {sessionUser.name || "Learner"}
              </h1>
              {sessionUser.role === "admin" && (
                <Badge variant="secondary" className="gap-1">
                  <ShieldCheck className="size-3.5" />
                  Admin
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <Mail className="size-3.5" />
              {sessionUser.email}
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/courses"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <BookOpen className="mr-2 size-4" />
          My Courses
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Enrollments</CardDescription>
            <CardTitle className="text-3xl">{enrollmentCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed Lessons</CardDescription>
            <CardTitle className="text-3xl">{completedLessonsCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="size-4" />
            Profile Details
          </CardTitle>
          <CardDescription>
            Update your public display name shown across courses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            initialName={sessionUser.name ?? ""}
            email={sessionUser.email}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackdrop variant="subtle" />
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl px-4 py-14 text-sm text-muted-foreground">
              Loading profile...
            </div>
          }
        >
          <ProfileContent />
        </Suspense>
      </main>
    </div>
  );
}
