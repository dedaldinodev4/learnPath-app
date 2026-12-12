import { getPathLessonIds, type CatalogIndex } from "./catalog";
import type { LearnerState } from "./learner";
import {
  calculateProgress,
  findNextIncompleteLessonId,
  getCompletedLessonIds,
  type Progress,
} from "./progress";
import type { Course, LearningPath, Lesson } from "./types";

export interface PathProgress {
  progress: Progress;
  next: { course: Course; lesson: Lesson } | null;
  isStarted: boolean;
}

/**
 * Progress along one path, derived from completed lessons. Works for any path, enrolled
 * or not: a path nobody has touched has 0 progress and "next" is its very first lesson.
 */
export function getPathProgress(
  index: CatalogIndex,
  state: LearnerState,
  path: LearningPath,
): PathProgress {
  const lessonIds = getPathLessonIds(index, path);
  const completed = getCompletedLessonIds(state.lessonProgress);
  const progress = calculateProgress(lessonIds, completed);

  const nextLessonId = findNextIncompleteLessonId(lessonIds, completed);
  const lesson = nextLessonId ? index.lessonById.get(nextLessonId) : undefined;
  const course = lesson ? index.courseById.get(lesson.courseId) : undefined;

  const pathCourseIds = new Set(
    path.stageIds.flatMap((stageId) => index.stageById.get(stageId)?.courseIds ?? []),
  );
  const enrolledInPath = state.enrollments.some((e) => pathCourseIds.has(e.courseId));

  return {
    progress,
    next: lesson && course ? { course, lesson } : null,
    isStarted: progress.completedLessons > 0 || enrolledInPath,
  };
}
