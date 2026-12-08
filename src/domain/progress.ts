import type { LessonId, LessonProgress } from "./types";

export interface Progress {
  completedLessons: number;
  totalLessons: number;
  percent: number;
  isComplete: boolean;
}


export function getCompletedLessonIds( progress: readonly LessonProgress[]): Set<LessonId> {
  const completed = new Set<LessonId>();
  for (const entry of progress) {
    if (entry.completedAt !== null) completed.add(entry.lessonId);
  }
  return completed;
}


export function calculateProgress(
  lessonIds: readonly LessonId[],
  completedLessonIds: ReadonlySet<LessonId>,
): Progress {
  const uniqueLessonIds = new Set(lessonIds);
  const totalLessons = uniqueLessonIds.size;

  let completedLessons = 0;
  for (const lessonId of uniqueLessonIds) {
    if (completedLessonIds.has(lessonId)) completedLessons += 1;
  }

  const isComplete = totalLessons > 0 && completedLessons === totalLessons;
  const percent =
    totalLessons === 0
      ? 0
      : Math.floor((completedLessons * 100) / totalLessons);

  return { completedLessons, totalLessons, percent, isComplete };
}


export function findNextIncompleteLessonId(
  orderedLessonIds: readonly LessonId[],
  completedLessonIds: ReadonlySet<LessonId>,
): LessonId | null {
  for (const lessonId of orderedLessonIds) {
    if (!completedLessonIds.has(lessonId)) return lessonId;
  }
  return null;
}
