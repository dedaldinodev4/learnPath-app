import { getCourseLessonIds, type CatalogIndex } from "./catalog";
import type { LearnerState } from "./learner";
import { findNextIncompleteLessonId, getCompletedLessonIds } from "./progress";
import type { Course, Lesson } from "./types";

export interface ResumeLesson {
  lesson: Lesson;
  isResume: boolean;
}

/**
 * The lesson to open for "Continue" in one course: the unfinished lesson opened most
 * recently, else the next unfinished lesson in order. null when the course is complete.
 * Visits to lessons of other courses are ignored.
 */
export function getResumeLesson(
  index: CatalogIndex,
  state: LearnerState,
  course: Course,
): ResumeLesson | null {
  const lessonIds = getCourseLessonIds(index, course);
  const inCourse = new Set(lessonIds);

  let resume: Lesson | undefined;
  let latestVisit = Number.NEGATIVE_INFINITY;
  for (const entry of state.lessonProgress) {
    if (entry.completedAt !== null || !inCourse.has(entry.lessonId)) continue;
    const lesson = index.lessonById.get(entry.lessonId);
    const visitedAt = Date.parse(entry.lastVisitedAt);
    if (lesson && visitedAt > latestVisit) {
      resume = lesson;
      latestVisit = visitedAt;
    }
  }
  if (resume) return { lesson: resume, isResume: true };

  const nextId = findNextIncompleteLessonId(lessonIds, getCompletedLessonIds(state.lessonProgress));
  const next = nextId ? index.lessonById.get(nextId) : undefined;
  return next ? { lesson: next, isResume: false } : null;
}
