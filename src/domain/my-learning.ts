import type { EnrolledCourseSummary } from "./learner-selectors";

export const MY_LEARNING_VIEWS = ["active", "completed"] as const;
export type MyLearningView = (typeof MY_LEARNING_VIEWS)[number];

export interface MyLearningCounts {
  active: number;
  completed: number;
}

/** "Active" means enrolled and not finished, so it includes courses not started yet. */
export function getMyLearningCounts(
  summaries: readonly EnrolledCourseSummary[],
): MyLearningCounts {
  const completed = summaries.filter((s) => s.status === "completed").length;
  return { active: summaries.length - completed, completed };
}

/** Courses for one view, most recently active first (ties by title, so order is stable). */
export function selectMyLearningCourses(
  summaries: readonly EnrolledCourseSummary[],
  view: MyLearningView,
): EnrolledCourseSummary[] {
  return summaries
    .filter((summary) => (view === "completed") === (summary.status === "completed"))
    .sort(
      (a, b) =>
        Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt) ||
        a.course.title.localeCompare(b.course.title, "en"),
    );
}
