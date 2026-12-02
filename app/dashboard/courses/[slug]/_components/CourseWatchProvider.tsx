"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { CourseSidebarData } from "@/app/data/course/get-course-sidebar-data";

interface CourseWatchContextValue {
  course: CourseSidebarData;
  isLessonCompleted: (lessonId: string) => boolean;
  markLessonOptimistic: (lessonId: string) => void;
  rollbackLessonOptimistic: (lessonId: string) => void;
}

const CourseWatchContext = createContext<CourseWatchContextValue | null>(null);

interface CourseWatchProviderProps {
  initialCourse: CourseSidebarData;
  children: React.ReactNode;
}

export function CourseWatchProvider({
  initialCourse,
  children,
}: CourseWatchProviderProps) {
  const [optimisticCompletedIds, setOptimisticCompletedIds] = useState<
    Set<string>
  >(() => new Set());

  const markLessonOptimistic = useCallback((lessonId: string) => {
    setOptimisticCompletedIds((prev) => {
      if (prev.has(lessonId)) return prev;
      const next = new Set(prev);
      next.add(lessonId);
      return next;
    });
  }, []);

  const rollbackLessonOptimistic = useCallback((lessonId: string) => {
    setOptimisticCompletedIds((prev) => {
      if (!prev.has(lessonId)) return prev;
      const next = new Set(prev);
      next.delete(lessonId);
      return next;
    });
  }, []);

  const course = useMemo<CourseSidebarData>(() => {
    if (optimisticCompletedIds.size === 0) return initialCourse;

    return {
      ...initialCourse,
      chapters: initialCourse.chapters.map((chapter) => ({
        ...chapter,
        lessons: chapter.lessons.map((lesson) => {
          const alreadyCompleted = lesson.lessonProgress.some(
            (p) => p.completed
          );
          if (alreadyCompleted || !optimisticCompletedIds.has(lesson.id)) {
            return lesson;
          }
          return {
            ...lesson,
            lessonProgress: [{ completed: true }],
          };
        }),
      })),
    };
  }, [initialCourse, optimisticCompletedIds]);

  const isLessonCompleted = useCallback(
    (lessonId: string) => {
      for (const chapter of course.chapters) {
        for (const lesson of chapter.lessons) {
          if (lesson.id === lessonId) {
            return lesson.lessonProgress.some((p) => p.completed);
          }
        }
      }
      return optimisticCompletedIds.has(lessonId);
    },
    [course.chapters, optimisticCompletedIds]
  );

  const value = useMemo<CourseWatchContextValue>(
    () => ({
      course,
      isLessonCompleted,
      markLessonOptimistic,
      rollbackLessonOptimistic,
    }),
    [course, isLessonCompleted, markLessonOptimistic, rollbackLessonOptimistic]
  );

  return (
    <CourseWatchContext.Provider value={value}>
      {children}
    </CourseWatchContext.Provider>
  );
}

export function useCourseWatch() {
  const context = useContext(CourseWatchContext);
  if (!context) {
    throw new Error("useCourseWatch must be used within a CourseWatchProvider");
  }
  return context;
}
