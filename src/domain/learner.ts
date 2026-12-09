import type { CatalogIndex } from "./catalog";
import {
  ACTIVITY_TYPES,
  type Enrollment,
  type LearnerPreferences,
  type LearningActivity,
  type LessonNote,
  type LessonProgress,
} from "./types";

/**
 * Everything the learner owns. Derived values (progress, streaks, weekly minutes)
 * are NOT stored here; they are computed from this state and the catalog.
 */
export interface LearnerState {
  preferences: LearnerPreferences;
  enrollments: readonly Enrollment[];
  lessonProgress: readonly LessonProgress[];
  notes: readonly LessonNote[];
  activity: readonly LearningActivity[];
}

export const DEFAULT_DISPLAY_NAME = "Learner";
export const DEFAULT_WEEKLY_GOAL_MINUTES = 120;

/** The clean state: no enrollments, progress, notes, or activity. */
export function createEmptyLearnerState(): LearnerState {
  return {
    preferences: {
      displayName: DEFAULT_DISPLAY_NAME,
      weeklyGoalMinutes: DEFAULT_WEEKLY_GOAL_MINUTES,
    },
    enrollments: [],
    lessonProgress: [],
    notes: [],
    activity: [],
  };
}

const isValidDate = (value: string) => !Number.isNaN(Date.parse(value));


export function validateLearnerState(
  state: LearnerState,
  index: CatalogIndex,
): string[] {
  const problems: string[] = [];
  const report = (message: string) => problems.push(message);

  const { preferences } = state;
  if (preferences.displayName.trim() === "") {
    report("Preferences: displayName must not be empty");
  }
  if (
    !Number.isInteger(preferences.weeklyGoalMinutes) ||
    preferences.weeklyGoalMinutes <= 0
  ) {
    report("Preferences: weeklyGoalMinutes must be a positive integer");
  }

  // Enrollments
  const enrolledAtByCourse = new Map<string, string>();
  for (const enrollment of state.enrollments) {
    const where = `Enrollment ${enrollment.courseId}`;
    if (enrolledAtByCourse.has(enrollment.courseId)) {
      report(`${where}: duplicate enrollment`);
    }
    if (!index.courseById.has(enrollment.courseId)) {
      report(`${where}: unknown course`);
    }
    if (!isValidDate(enrollment.enrolledAt)) {
      report(`${where}: enrolledAt is not a valid date`);
    }
    enrolledAtByCourse.set(enrollment.courseId, enrollment.enrolledAt);
  }

  // Lesson progress
  const progressLessonIds = new Set<string>();
  for (const progress of state.lessonProgress) {
    const where = `Progress ${progress.lessonId}`;
    if (progressLessonIds.has(progress.lessonId)) {
      report(`${where}: duplicate entry`);
    }
    progressLessonIds.add(progress.lessonId);

    const lesson = index.lessonById.get(progress.lessonId);
    if (!lesson) {
      report(`${where}: unknown lesson`);
      continue;
    }
    const enrolledAt = enrolledAtByCourse.get(lesson.courseId);
    if (enrolledAt === undefined) {
      report(`${where}: course ${lesson.courseId} is not enrolled`);
    }
    if (!isValidDate(progress.lastVisitedAt)) {
      report(`${where}: lastVisitedAt is not a valid date`);
    }
    if (progress.completedAt !== null) {
      if (!isValidDate(progress.completedAt)) {
        report(`${where}: completedAt is not a valid date`);
      } else {
        if (enrolledAt !== undefined && Date.parse(progress.completedAt) < Date.parse(enrolledAt)) {
          report(`${where}: completed before enrollment`);
        }
        if (Date.parse(progress.lastVisitedAt) < Date.parse(progress.completedAt)) {
          report(`${where}: lastVisitedAt is before completedAt`);
        }
      }
    }
  }

  // Notes
  const noteIds = new Set<string>();
  for (const note of state.notes) {
    const where = `Note ${note.id}`;
    if (noteIds.has(note.id)) report(`${where}: duplicate id`);
    noteIds.add(note.id);

    const lesson = index.lessonById.get(note.lessonId);
    if (!lesson) {
      report(`${where}: unknown lesson ${note.lessonId}`);
    } else if (lesson.courseId !== note.courseId) {
      report(`${where}: courseId ${note.courseId} does not match lesson's course ${lesson.courseId}`);
    }
    if (!enrolledAtByCourse.has(note.courseId)) {
      report(`${where}: course ${note.courseId} is not enrolled`);
    }
    if (note.content.trim() === "") {
      report(`${where}: content must not be empty`);
    }
    if (!isValidDate(note.createdAt) || !isValidDate(note.updatedAt)) {
      report(`${where}: createdAt/updatedAt must be valid dates`);
    } else if (Date.parse(note.updatedAt) < Date.parse(note.createdAt)) {
      report(`${where}: updatedAt is before createdAt`);
    }
  }

  // Activity
  const activityIds = new Set<string>();
  for (const entry of state.activity) {
    const where = `Activity ${entry.id}`;
    if (activityIds.has(entry.id)) report(`${where}: duplicate id`);
    activityIds.add(entry.id);

    if (!ACTIVITY_TYPES.includes(entry.type)) {
      report(`${where}: invalid type ${entry.type}`);
    }
    if (!index.courseById.has(entry.courseId)) {
      report(`${where}: unknown course ${entry.courseId}`);
    }
    if (entry.lessonId !== undefined) {
      const lesson = index.lessonById.get(entry.lessonId);
      if (!lesson) {
        report(`${where}: unknown lesson ${entry.lessonId}`);
      } else if (lesson.courseId !== entry.courseId) {
        report(`${where}: lesson ${entry.lessonId} is not in course ${entry.courseId}`);
      }
    } else if (entry.type !== "enrolled") {
      report(`${where}: ${entry.type} requires a lessonId`);
    }
    if (!isValidDate(entry.occurredAt)) {
      report(`${where}: occurredAt is not a valid date`);
    }
    if (
      entry.durationMinutes !== undefined &&
      (!Number.isFinite(entry.durationMinutes) || entry.durationMinutes <= 0)
    ) {
      report(`${where}: durationMinutes must be positive`);
    }
  }

  return problems;
}
