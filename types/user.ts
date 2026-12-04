export type EnrolledCourse = {
  id: string;
  title: string;
  slug: string;
  smallDescription: string;
  fileKey: string;
  imageUrl: string | null;
  level: string;
  category: string;
  duration: number;
  chapters: {
    id: string;
    title: string;
    position: number;
    lessons: {
      id: string;
      title: string;
      position: number;
      lessonProgress: {
        completed: boolean;
      }[];
    }[];
  }[];
};
