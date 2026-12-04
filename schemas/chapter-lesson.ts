import { z } from "zod";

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

export const MarkLessonSchema = z.object({
  lessonId: z.string().min(1, "Lesson ID is required."),
  courseSlug: z.string().min(1, "Course slug is required."),
});

export type MarkLessonSchemaType = z.infer<typeof MarkLessonSchema>;
