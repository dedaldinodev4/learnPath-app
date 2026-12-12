import type { CatalogIndex } from "@/domain/catalog";
import type { LearnerState } from "@/domain/./learner";
import { isEnrolled } from "@/domain/learner-actions";
import type { LessonId, LessonProgress } from "@/domain/types";

/**
 * Lesson actions are pure: they return a new state, or the SAME object when nothing
 * changes. All of them require an enrollment in the lesson's course.
 */

function replaceProgress(
  list: readonly LessonProgress[],
  entry: LessonProgress,
): LessonProgress[] {
  const exists = list.some((item) => item.lessonId === entry.lessonId);
  return exists
    ? list.map((item) => (item.lessonId === entry.lessonId ? entry : item))
    : [...list, entry];
}

function getEnrolledLesson(state: LearnerState, index: CatalogIndex, lessonId: LessonId) {
  const lesson = index.lessonById.get(lessonId);
  return lesson && isEnrolled(state, lesson.courseId) ? lesson : undefined;
}

/** Records that a lesson was opened. Never changes completion. */
export function visitLesson(
  state: LearnerState,
  index: CatalogIndex,
  lessonId: LessonId,
  now: Date,
): LearnerState {
  if (!getEnrolledLesson(state, index, lessonId)) return state;

  const existing = state.lessonProgress.find((item) => item.lessonId === lessonId);
  // Keep lastVisitedAt at or after completedAt, even if the clock moved backwards.
  const visitedAt = new Date(
    Math.max(now.getTime(), existing?.completedAt ? Date.parse(existing.completedAt) : 0),
  ).toISOString();

  if (existing && existing.lastVisitedAt === visitedAt) return state;
  return {
    ...state,
    lessonProgress: replaceProgress(state.lessonProgress, {
      lessonId,
      completedAt: existing?.completedAt ?? null,
      lastVisitedAt: visitedAt,
    }),
  };
}

/** Marks a lesson complete and logs the study time. No-op if already complete. */
export function completeLesson(
  state: LearnerState,
  index: CatalogIndex,
  lessonId: LessonId,
  now: Date,
): LearnerState {
  const lesson = getEnrolledLesson(state, index, lessonId);
  if (!lesson) return state;
  const existing = state.lessonProgress.find((item) => item.lessonId === lessonId);
  if (existing?.completedAt) return state;

  const at = now.toISOString();
  return {
    ...state,
    lessonProgress: replaceProgress(state.lessonProgress, {
      lessonId,
      completedAt: at,
      lastVisitedAt: at,
    }),
    activity: [
      ...state.activity,
      {
        id: `activity-complete-${lessonId}-${now.getTime()}`,
        type: "lesson_completed",
        courseId: lesson.courseId,
        lessonId,
        occurredAt: at,
        durationMinutes: lesson.estimatedMinutes,
      },
    ],
  };
}

/**
 * Undoes a completion. The latest "lesson_completed" activity for that lesson is removed
 * too, so completing it again does not count the same study time twice.
 */
export function uncompleteLesson(
  state: LearnerState,
  lessonId: LessonId,
): LearnerState {
  const existing = state.lessonProgress.find((item) => item.lessonId === lessonId);
  if (!existing || existing.completedAt === null) return state;

  let removeAt = -1;
  state.activity.forEach((entry, position) => {
    if (entry.type === "lesson_completed" && entry.lessonId === lessonId) removeAt = position;
  });

  return {
    ...state,
    lessonProgress: replaceProgress(state.lessonProgress, { ...existing, completedAt: null }),
    activity: state.activity.filter((_, position) => position !== removeAt),
  };
}
