import type { auth } from "@/lib/auth";
import type { ApiResponse } from "./api";

export type AdminCourse = {
  id: string;
  title: string;
  smallDescription: string;
  fileKey: string;
  imageUrl?: string | null;
  price: number;
  duration: number;
  level: string;
  category: string;
  slug: string;
  status: string;
  createdAt: Date;
  _count: { chapters: number };
};

export type AdminCourseWithChapters = {
  id: string;
  title: string;
  description: string;
  smallDescription: string;
  fileKey: string;
  imageUrl?: string | null;
  price: number;
  duration: number;
  level: string;
  category: string;
  slug: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  chapters: {
    id: string;
    title: string;
    position: number;
    lessons: {
      id: string;
      title: string;
      description: string | null;
      thumbnailKey: string | null;
      thumbnailUrl?: string | null;
      videoKey: string | null;
      position: number;
    }[];
  }[];
};

export type AdminLesson = {
  id: string;
  title: string;
  description: string | null;
  thumbnailKey: string | null;
  videoKey: string | null;
  position: number;
  chapterId: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  chapter: {
    id: string;
    title: string;
    courseId: string;
    course: {
      id: string;
      title: string;
    };
  };
};

export type DashboardStats = {
  totalSignups: number;
  totalCustomers: number;
  totalCourses: number;
  totalLessons: number;
};

export type EnrollmentStat = {
  date: string; // "YYYY-MM-DD"
  enrollments: number;
};

export type RequireAdminActionResult =
  | {
      authorized: true;
      session: NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
    }
  | {
      authorized: false;
      code: "unauthorized" | "forbidden" | "session_error";
      error: ApiResponse<never>;
    };
