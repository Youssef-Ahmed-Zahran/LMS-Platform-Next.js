import { useMemo } from "react";

export interface CourseProgressLesson {
  id: string;
  lessonProgress: { completed: boolean }[];
}

export interface CourseProgressChapter {
  lessons: CourseProgressLesson[];
}

export interface CourseProgressData {
  chapters: CourseProgressChapter[];
}

export interface CourseProgressResult {
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
}

export function calculateCourseProgress(
  courseData: CourseProgressData
): CourseProgressResult {
  let totalLessons = 0;
  let completedLessons = 0;

  for (const chapter of courseData.chapters) {
    for (const lesson of chapter.lessons) {
      totalLessons++;
      if (lesson.lessonProgress.some((progress) => progress.completed)) {
        completedLessons++;
      }
    }
  }

  const progressPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    totalLessons,
    completedLessons,
    progressPercentage,
  };
}

export function useCourseProgress(
  courseData: CourseProgressData
): CourseProgressResult {
  return useMemo(() => calculateCourseProgress(courseData), [courseData]);
}
