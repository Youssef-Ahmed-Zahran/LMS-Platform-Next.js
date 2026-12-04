import { z } from "zod";

export const courseLevels = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export const courseStatus = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const courseCategory = [
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Machine Learning",
  "AI",
  "UI/UX",
  "Digital Marketing",
  "Business",
  "Other",
] as const;

export const CourseSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().min(1, "Price is required"),
  fileKey: z.string().min(1, "File is required") ,
  duration: z.coerce.number().min(1, "Duration is required").max(500, "Duration is too long"),
  level: z.enum(courseLevels, {message: "Level is required"}),
  category: z.string().trim().min(1, "Category is required").max(60, "Category is too long"),
  smallDescription: z.string().min(5, "Small description is too short").max(200, "Small description is too long"),
  slug: z.string().min(3, "Slug is required"),
  status: z.enum(courseStatus, {message: "Status is required"}),
});

export const CategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name must be 60 characters or less"),
});

export type CategorySchemaType = z.infer<typeof CategorySchema>;

export type CourseSchemaType = z.infer<typeof CourseSchema>;
export type CourseSchemaInput = z.input<typeof CourseSchema>;

export const ChapterSchema = z.object({
  title: z
    .string()
    .min(1, "Chapter title is required")
    .max(100, "Chapter title is too long"),
});

export type ChapterSchemaType = z.infer<typeof ChapterSchema>;

export const LessonSchema = z.object({
  title: z
    .string()
    .min(1, "Lesson title is required")
    .max(100, "Lesson title is too long"),
});

export type LessonSchemaType = z.infer<typeof LessonSchema>;

export const LessonEditSchema = z.object({
  title: z
    .string()
    .min(1, "Lesson title is required")
    .max(100, "Lesson title is too long"),
  description: z.string().optional().nullable(),
  thumbnailKey: z.string().optional().nullable(),
  videoKey: z.string().optional().nullable(),
});

export type LessonEditSchemaType = z.infer<typeof LessonEditSchema>;
export type LessonEditSchemaInput = z.input<typeof LessonEditSchema>;

