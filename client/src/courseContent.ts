export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  paragraphs?: string[];
  keyPoints?: string[];
};

export type QuizQuestion = {
  question: string;
  options: string[];
};

export type CourseModule = {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  quizQuestionCount: number;
  quiz?: QuizQuestion[];
};

export type CourseContentResponse = {
  modules: CourseModule[];
  videos: CourseVideo[];
};

export type CourseVideo = {
  id: string;
  title: string;
};

export const courseVideoCounts: Record<string, number> = {
  'course-digital-marketing': 3,
  'course-ai-engineering': 3,
  'course-data-science': 3,
  'course-cybersecurity': 3,
};

export const courseCatalogIds = [
  'course-digital-marketing',
  'course-ai-engineering',
  'course-data-science',
  'course-cybersecurity'
];

export function getCourseUnitCount(modules: CourseModule[]): number {
  return modules.reduce((total, module) => total + module.lessons.length + 1, 0);
}

export function completedCourseUnits(progress: number, unitCount: number): number {
  return Math.min(unitCount, Math.round(progress * unitCount / 100));
}

export function courseProgress(completedUnits: number, unitCount: number): number {
  return unitCount === 0 ? 0 : Math.round(completedUnits * 100 / unitCount);
}
