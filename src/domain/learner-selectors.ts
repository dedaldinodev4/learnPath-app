import {
  getCourseLessonIds,
  getPathLessonIds,
  type CatalogIndex,
} from "./catalog";

import type { LearnerState } from "./learner";

import {
  calculateProgress,
  findNextIncompleteLessonId,
  getCompletedLessonIds,
  type Progress,
} from "./progress";

import type {
  ActivityType,
  Course,
  ISODateString,
  LearningPath,
  Lesson,
  LessonId,
} from "./types";

/** Everything here is derived from LearnerState + the catalog. Nothing is stored. */

export type CourseStatus = "not-started" | "in-progress" | "completed";

export interface EnrolledCourseSummary {
  course: Course;
  enrolledAt: ISODateString;
  progress: Progress;
  status: CourseStatus;
  /** Latest lesson visit, or the enrollment time when nothing was opened yet. */
  lastActivityAt: ISODateString;
  nextLessonId: LessonId | null;
}

/** One summary per enrollment, in enrollment order. Unknown courses are skipped. */
export function getEnrolledCourseSummaries(
  index: CatalogIndex,
  state: LearnerState,
): EnrolledCourseSummary[] {
  const completed = getCompletedLessonIds(state.lessonProgress);
  const summaries: EnrolledCourseSummary[] = [];

  for (const enrollment of state.enrollments) {
    const course = index.courseById.get(enrollment.courseId);
    if (!course) continue;

    const lessonIds = getCourseLessonIds(index, course);
    const lessonIdSet = new Set(lessonIds);
    const progress = calculateProgress(lessonIds, completed);

    let lastActivityAt = enrollment.enrolledAt;
    let hasVisits = false;
    for (const entry of state.lessonProgress) {
      if (!lessonIdSet.has(entry.lessonId)) continue;
      hasVisits = true;
      if (Date.parse(entry.lastVisitedAt) > Date.parse(lastActivityAt)) {
        lastActivityAt = entry.lastVisitedAt;
      }
    }

    const status: CourseStatus = progress.isComplete
      ? "completed"
      : progress.completedLessons > 0 || hasVisits
        ? "in-progress"
        : "not-started";

    summaries.push({
      course,
      enrolledAt: enrollment.enrolledAt,
      progress,
      status,
      lastActivityAt,
      nextLessonId: findNextIncompleteLessonId(lessonIds, completed),
    });
  }
  return summaries;
}

export interface ContinueLearning {
  course: Course;
  lesson: Lesson;
  progress: Progress;
  /** true: reopen a lesson already started. false: the next lesson in order. */
  isResume: boolean;
}

/**
 * Where to pick up: the most recently active unfinished enrolled course, at the lesson
 * the learner last opened without finishing, or else the next lesson in order.
 */
export function getContinueLearning(
  index: CatalogIndex,
  state: LearnerState,
): ContinueLearning | null {
  const candidates = getEnrolledCourseSummaries(index, state)
    .filter((summary) => summary.status !== "completed")
    .sort(
      (a, b) =>
        Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt) ||
        a.course.title.localeCompare(b.course.title, "en"),
    );
  const top = candidates[0];
  if (!top) return null;

  let resume: Lesson | undefined;
  let resumeVisitedAt = Number.NEGATIVE_INFINITY;
  for (const entry of state.lessonProgress) {
    if (entry.completedAt !== null) continue;
    const lesson = index.lessonById.get(entry.lessonId);
    if (!lesson || lesson.courseId !== top.course.id) continue;
    const visitedAt = Date.parse(entry.lastVisitedAt);
    if (visitedAt > resumeVisitedAt) {
      resume = lesson;
      resumeVisitedAt = visitedAt;
    }
  }

  const next = top.nextLessonId ? index.lessonById.get(top.nextLessonId) : undefined;
  const lesson = resume ?? next;
  if (!lesson) return null;
  return { course: top.course, lesson, progress: top.progress, isResume: resume !== undefined };
}

export interface LearnerMetrics {
  /** Enrolled and not finished (includes courses not started yet). */
  activeCourses: number;
  completedCourses: number;
  lessonsCompleted: number;
  /** Estimated minutes of the lessons completed, from the catalog. */
  minutesLearned: number;
}

export function getLearnerMetrics(
  index: CatalogIndex,
  state: LearnerState,
): LearnerMetrics {
  const summaries = getEnrolledCourseSummaries(index, state);
  let lessonsCompleted = 0;
  let minutesLearned = 0;
  for (const lessonId of getCompletedLessonIds(state.lessonProgress)) {
    const lesson = index.lessonById.get(lessonId);
    if (!lesson) continue;
    lessonsCompleted += 1;
    minutesLearned += lesson.estimatedMinutes;
  }
  return {
    activeCourses: summaries.filter((s) => s.status !== "completed").length,
    completedCourses: summaries.filter((s) => s.status === "completed").length,
    lessonsCompleted,
    minutesLearned,
  };
}

export interface WeeklyDay {
  /** Local calendar date, "YYYY-MM-DD". */
  date: string;
  minutes: number;
}

export interface WeeklyActivity {
  /** Oldest first; the last entry is today. */
  days: WeeklyDay[];
  totalMinutes: number;
  goalMinutes: number;
  goalReached: boolean;
}

export const WEEKLY_WINDOW_DAYS = 7;

/** Local-time calendar key, so "today" means the learner's today. */
export function toLocalDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Minutes studied per day over the last 7 local days, today included. Counts only
 * lesson_completed activity that has a duration.
 */
export function getWeeklyActivity(state: LearnerState, now: Date): WeeklyActivity {
  const days: WeeklyDay[] = [];
  for (let offset = WEEKLY_WINDOW_DAYS - 1; offset >= 0; offset -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    days.push({ date: toLocalDateKey(day), minutes: 0 });
  }
  const byDate = new Map(days.map((day) => [day.date, day]));

  for (const entry of state.activity) {
    if (entry.type !== "lesson_completed" || entry.durationMinutes === undefined) continue;
    const occurred = new Date(entry.occurredAt);
    if (Number.isNaN(occurred.getTime())) continue;
    const bucket = byDate.get(toLocalDateKey(occurred));
    if (bucket) bucket.minutes += entry.durationMinutes;
  }

  const totalMinutes = days.reduce((total, day) => total + day.minutes, 0);
  const goalMinutes = state.preferences.weeklyGoalMinutes;
  return { days, totalMinutes, goalMinutes, goalReached: totalMinutes >= goalMinutes };
}

export interface ActivePath {
  path: LearningPath;
  progress: Progress;
  /** The next lesson on the path, with its course. null when nothing is left. */
  next: { course: Course; lesson: Lesson } | null;
}

/** Paths that include a course the learner is enrolled in and that are not finished yet. */
export function getActivePaths(index: CatalogIndex, state: LearnerState): ActivePath[] {
  const enrolledCourseIds = new Set(state.enrollments.map((e) => e.courseId));
  const completed = getCompletedLessonIds(state.lessonProgress);
  const active: ActivePath[] = [];

  for (const path of index.catalog.paths) {
    const stageCourseIds = path.stageIds.flatMap(
      (stageId) => index.stageById.get(stageId)?.courseIds ?? [],
    );
    if (!stageCourseIds.some((courseId) => enrolledCourseIds.has(courseId))) continue;

    const lessonIds = getPathLessonIds(index, path);
    const progress = calculateProgress(lessonIds, completed);
    if (progress.isComplete) continue;

    const nextLessonId = findNextIncompleteLessonId(lessonIds, completed);
    const lesson = nextLessonId ? index.lessonById.get(nextLessonId) : undefined;
    const course = lesson ? index.courseById.get(lesson.courseId) : undefined;
    active.push({ path, progress, next: lesson && course ? { course, lesson } : null });
  }
  return active;
}

export interface RecentActivityItem {
  id: string;
  type: ActivityType;
  occurredAt: ISODateString;
  courseTitle: string;
  lessonTitle: string | null;
}

/** Newest first. Entries for courses that no longer exist are skipped. */
export function getRecentActivity(
  index: CatalogIndex,
  state: LearnerState,
  limit = 5,
): RecentActivityItem[] {
  const items: RecentActivityItem[] = [];
  // Later entries win ties, since the log is appended in order.
  const newestFirst = state.activity
    .map((entry, position) => ({ entry, position }))
    .sort(
      (a, b) =>
        Date.parse(b.entry.occurredAt) - Date.parse(a.entry.occurredAt) ||
        b.position - a.position,
    );

  for (const { entry } of newestFirst) {
    const course = index.courseById.get(entry.courseId);
    if (!course) continue;
    items.push({
      id: entry.id,
      type: entry.type,
      occurredAt: entry.occurredAt,
      courseTitle: course.title,
      lessonTitle: entry.lessonId ? (index.lessonById.get(entry.lessonId)?.title ?? null) : null,
    });
    if (items.length >= limit) break;
  }
  return items;
}
