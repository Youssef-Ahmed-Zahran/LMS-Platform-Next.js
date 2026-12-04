export type PublicLesson = {
  id: string;
  title: string;
  description: string | null;
  thumbnailUrl?: string | null;
  position: number;
};

export type PublicChapter = {
  id: string;
  title: string;
  position: number;
  lessons: PublicLesson[];
};

export type PublicCourseWithChapters = {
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
  createdAt: Date;
  chapters: PublicChapter[];
};

export type PublicCourse = {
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
  _count: { chapters: number };
};

export type CourseSidebarLesson = {
  id: string;
  title: string;
  position: number;
  description: string | null;
  lessonProgress: {
    completed: boolean;
  }[];
};

export type CourseSidebarChapter = {
  id: string;
  title: string;
  position: number;
  lessons: CourseSidebarLesson[];
};

export type CourseSidebarData = {
  id: string;
  title: string;
  slug: string;
  category: string;
  level: string;
  duration: number;
  chapters: CourseSidebarChapter[];
};

export type LessonContentData = {
  id: string;
  title: string;
  description: string | null;
  position: number;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  chapter: {
    id: string;
    title: string;
    position: number;
    course: {
      id: string;
      title: string;
      slug: string;
    };
  };
  isCompleted: boolean;
  isLastLessonInChapter: boolean;
  isLastLessonInCourse: boolean;
  prevLessonId: string | null;
  nextLessonId: string | null;
};

export type MarkLessonCompleteResult = {
  chapterCompleted: boolean;
  courseCompleted: boolean;
  nextLessonId: string | null;
};

export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
};

export type AdminCategoryItem = CategoryItem & {
  courseCount: number;
  createdAt: Date;
};
