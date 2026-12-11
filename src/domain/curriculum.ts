import { getCourseModules, type CatalogIndex } from "./catalog";
import type { Course, Lesson, Module } from "./types";

export interface CurriculumModule {
  module: Module;
  lessons: Lesson[];
  estimatedMinutes: number;
}

/**
 * A course's curriculum grouped by module, in order, with each module's total time.
 * Missing lessons are skipped (validateCatalog reports them) rather than throwing.
 */
export function getCourseCurriculum(
  index: CatalogIndex,
  course: Course,
): CurriculumModule[] {
  return getCourseModules(index, course).map((module) => {
    const lessons = module.lessonIds
      .map((lessonId) => index.lessonById.get(lessonId))
      .filter((lesson): lesson is Lesson => lesson !== undefined);
    return {
      module,
      lessons,
      estimatedMinutes: lessons.reduce((total, lesson) => total + lesson.estimatedMinutes, 0),
    };
  });
}
