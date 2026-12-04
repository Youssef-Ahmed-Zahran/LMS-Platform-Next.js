"use server";

import { revalidatePath, updateTag } from "next/cache";
import slugify from "slugify";
import { requireAdminAction } from "@/app/data/admin/require-admin";
import { tryCatch } from "@/hooks/try-catch";
import { prisma } from "@/lib/db";
import { CategorySchema } from "@/schemas/zodSchemas";
import { ApiResponse } from "@/types";

export async function createCategory(
  name: string
): Promise<ApiResponse<{ id: string; name: string; slug: string }>> {
  const adminCheck = await requireAdminAction();
  if (!adminCheck.authorized) return adminCheck.error;

  const validation = CategorySchema.safeParse({ name });
  if (!validation.success) {
    return {
      status: "error",
      message: validation.error.issues[0]?.message ?? "Invalid category name.",
    };
  }

  const normalizedName = validation.data.name.trim();
  const slug =
    slugify(normalizedName, { lower: true, strict: true }) ||
    normalizedName.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  if (!slug) {
    return {
      status: "error",
      message: "Category name must contain letters or numbers.",
    };
  }

  const { data: existing, error: lookupError } = await tryCatch(
    prisma.category.findFirst({
      where: {
        OR: [
          { slug },
          { name: { equals: normalizedName, mode: "insensitive" } },
        ],
      },
      select: { id: true },
    })
  );

  if (lookupError) {
    return {
      status: "error",
      message: "Failed to check existing categories.",
    };
  }

  if (existing) {
    return {
      status: "error",
      message: `Category "${normalizedName}" already exists.`,
    };
  }

  const { data: category, error } = await tryCatch(
    prisma.category.create({
      data: {
        name: normalizedName,
        slug,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    })
  );

  if (error || !category) {
    console.error("[createCategory] Failed to create category:", error);
    return {
      status: "error",
      message: "Failed to create category.",
    };
  }

  updateTag("categories");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/courses/create");
  revalidatePath("/courses");
  revalidatePath("/dashboard/courses");

  return {
    status: "success",
    message: `Category "${category.name}" added!`,
    data: category,
  };
}

export async function deleteCategory(
  categoryId: string
): Promise<ApiResponse<null>> {
  const adminCheck = await requireAdminAction();
  if (!adminCheck.authorized) return adminCheck.error;

  const { data: existing } = await tryCatch(
    prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, name: true },
    })
  );

  if (!existing) {
    return { status: "error", message: "Category not found." };
  }

  const { data: coursesUsingCategory } = await tryCatch(
    prisma.course.count({
      where: { category: { equals: existing.name, mode: "insensitive" } },
    })
  );

  if (coursesUsingCategory && coursesUsingCategory > 0) {
    return {
      status: "error",
      message: `Cannot delete "${existing.name}" because ${coursesUsingCategory} course${coursesUsingCategory === 1 ? "" : "s"} use it.`,
    };
  }

  const { error } = await tryCatch(
    prisma.category.delete({ where: { id: categoryId } })
  );

  if (error) {
    console.error("[deleteCategory] Failed to delete category:", error);
    return { status: "error", message: "Failed to delete category." };
  }

  updateTag("categories");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/courses/create");
  revalidatePath("/courses");
  revalidatePath("/dashboard/courses");

  return {
    status: "success",
    message: `Category "${existing.name}" deleted.`,
    data: null,
  };
}
