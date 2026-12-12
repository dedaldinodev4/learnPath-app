import { getCourseLessons, type CatalogIndex } from "@/domain/catalog";
import type { Course, Lesson, LessonId } from "@/domain/types";

export interface LessonNavigation {
  previous: Lesson | null;
  next: Lesson | null;
  position: number;
  total: number;
}

/**
 * Where a lesson sits in its course, across module boundaries. null when the lesson does
 * not belong to the course.
 */
export function getLessonNavigation(
  index: CatalogIndex,
  course: Course,
  lessonId: LessonId,
): LessonNavigation | null {
  const lessons = getCourseLessons(index, course);
  const at = lessons.findIndex((lesson) => lesson.id === lessonId);
  if (at === -1) return null;
  return {
    previous: lessons[at - 1] ?? null,
    next: lessons[at + 1] ?? null,
    position: at + 1,
    total: lessons.length,
  };
}
