import { describe, expect, it } from "vitest";
import { CourseSchema } from "@/schemas/course";

const validCourseInput = {
  title: "Next.js 16 Mastery",
  description: "Build full-stack apps with Next.js 16 and Prisma.",
  price: "49",
  fileKey: "courses/nextjs-16-cover.png",
  duration: "24",
  level: "INTERMEDIATE" as const,
  category: "Web Development",
  smallDescription: "Master Next.js 16 App Router and Cache Components.",
  slug: "nextjs-16-mastery",
  status: "PUBLISHED" as const,
};

describe("CourseSchema", () => {
  it("validates a complete course payload and coerces numeric fields", () => {
    const parsed = CourseSchema.safeParse(validCourseInput);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.price).toBe(49);
      expect(parsed.data.duration).toBe(24);
    }
  });

  it("rejects out-of-range duration and short smallDescription", () => {
    const parsed = CourseSchema.safeParse({
      ...validCourseInput,
      duration: 600,
      smallDescription: "Too",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const fields = parsed.error.issues.map((issue) => issue.path[0]);
      expect(fields).toContain("duration");
      expect(fields).toContain("smallDescription");
    }
  });

  it("rejects invalid course level or status", () => {
    const parsed = CourseSchema.safeParse({
      ...validCourseInput,
      level: "EXPERT",
      status: "DELETED",
    });

    expect(parsed.success).toBe(false);
  });
});
