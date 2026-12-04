import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getCachedAdminSession } from "@/app/data/admin/require-admin";
import { tryCatch } from "@/hooks/try-catch";
import { prisma } from "@/lib/db";
import { courseCategory } from "@/schemas/zodSchemas";

export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
};

export type AdminCategoryItem = CategoryItem & {
  courseCount: number;
  createdAt: Date;
};

/**
 * Fetches all available course categories, merging persisted `Category` rows
 * with any legacy/seeded `course.category` values so filters stay complete.
 */
export async function getCategories(): Promise<CategoryItem[]> {
  "use cache";
  cacheTag("categories");
  cacheTag("public-courses-list");
  cacheLife("minutes");

  const [rowsRes, courseCatsRes] = await Promise.all([
    tryCatch(
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      })
    ),
    tryCatch(
      prisma.course.findMany({
        where: { status: "PUBLISHED" },
        distinct: ["category"],
        select: { category: true },
      })
    ),
  ]);

  const rows = rowsRes.data ?? [];
  const byLowerName = new Map(
    rows.map((row) => [row.name.toLowerCase(), row])
  );

  for (const entry of courseCatsRes.data ?? []) {
    const key = entry.category.trim().toLowerCase();
    if (key && !byLowerName.has(key)) {
      byLowerName.set(key, {
        id: entry.category,
        name: entry.category,
        slug: key.replace(/[^a-z0-9]+/g, "-"),
      });
    }
  }

  if (byLowerName.size > 0) {
    return Array.from(byLowerName.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  return courseCategory.map((name) => ({
    id: name,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  }));
}

async function fetchCategoriesWithCounts(): Promise<AdminCategoryItem[]> {
  "use cache";
  cacheTag("categories");
  cacheTag("public-courses-list");
  cacheLife("minutes");

  const [categoriesRes, countsRes] = await Promise.all([
    tryCatch(
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true, createdAt: true },
      })
    ),
    tryCatch(
      prisma.course.groupBy({
        by: ["category"],
        _count: { _all: true },
      })
    ),
  ]);

  const categories = categoriesRes.data ?? [];
  const countsMap = new Map(
    (countsRes.data ?? []).map((entry) => [
      entry.category.toLowerCase(),
      entry._count._all,
    ])
  );

  return categories.map((cat) => ({
    ...cat,
    courseCount: countsMap.get(cat.name.toLowerCase()) ?? 0,
  }));
}

/**
 * Admin-only cached fetch of all categories with course usage counts.
 */
export async function adminGetCategoriesWithCounts(): Promise<
  AdminCategoryItem[] | null
> {
  const session = await getCachedAdminSession();
  if (!session) return null;

  return fetchCategoriesWithCounts();
}
