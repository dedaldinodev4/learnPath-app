import { describe, expect, it } from "vitest";
import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import { getPathBySlug, getPathLessonIds } from "./catalog";
import { createEmptyLearnerState, type LearnerState } from "./learner";
import {
  getActivePaths,
  getContinueLearning,
  getEnrolledCourseSummaries,
  getLearnerMetrics,
  getRecentActivity,
  getWeeklyActivity, 
  toLocalDateKey,
} from "./learner-selectors";
import type { LearningActivity } from "./types";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const seed = () => createSeedLearnerState(catalogIndex, NOW);
const summaryFor = (state: LearnerState, slug: string) =>
  getEnrolledCourseSummaries(catalogIndex, state).find((s) => s.course.slug === slug)!;

describe("getEnrolledCourseSummaries", () => {
  const summaries = getEnrolledCourseSummaries(catalogIndex, seed());

  it("returns one summary per enrollment, in enrollment order", () => {
    expect(summaries.map((s) => s.course.slug)).toEqual([
      "web-foundations",
      "data-literacy",
      "productive-learning-habits",
      "visual-design-basics",
    ]);
  });

  it("derives status and progress for each course", () => {
    expect(summaryFor(seed(), "web-foundations")).toMatchObject({
      status: "in-progress",
      nextLessonId: "web-foundations-m3-l1",
      progress: { completedLessons: 5, totalLessons: 8 },
    });
    expect(summaryFor(seed(), "data-literacy")).toMatchObject({ status: "completed", nextLessonId: null });
    expect(summaryFor(seed(), "visual-design-basics")).toMatchObject({
      status: "not-started",
      progress: { completedLessons: 0 },
    });
  });

  it("uses the latest lesson visit as last activity, else the enrollment time", () => {
    const web = summaryFor(seed(), "web-foundations");
    expect(Date.parse(web.lastActivityAt)).toBe(NOW.getTime() - 3 * 60 * 60 * 1000);
    const design = summaryFor(seed(), "visual-design-basics");
    expect(design.lastActivityAt).toBe(design.enrolledAt);
  });

  it("treats a visited but unfinished lesson as in progress", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      enrollments: [{ courseId: "course-web-foundations", enrolledAt: "2026-12-01T00:00:00.000Z" }],
      lessonProgress: [{ lessonId: "web-foundations-m1-l1", completedAt: null, lastVisitedAt: "2026-12-02T00:00:00.000Z" }],
    };
    expect(summaryFor(state, "web-foundations").status).toBe("in-progress");
  });

  it("returns nothing for a clean state", () => {
    expect(getEnrolledCourseSummaries(catalogIndex, createEmptyLearnerState())).toEqual([]);
  });
});

describe("getContinueLearning", () => {
  it("resumes the lesson that was opened last in the most recently active course", () => {
    const result = getContinueLearning(catalogIndex, seed())!;
    expect(result.course.slug).toBe("web-foundations");
    expect(result.lesson.id).toBe("web-foundations-m3-l1");
    expect(result.isResume).toBe(true);
    expect(result.progress.completedLessons).toBe(5);
  });

  it("falls back to the next lesson in order when none was left open", () => {
    const state = seed();
    const webOnly: LearnerState = {
      ...state,
      enrollments: state.enrollments.filter((e) => e.courseId === "course-web-foundations"),
      lessonProgress: state.lessonProgress.filter((p) => p.completedAt !== null),
    };
    const result = getContinueLearning(catalogIndex, webOnly)!;
    expect(result.lesson.id).toBe("web-foundations-m3-l1");
    expect(result.isResume).toBe(false);
  });

  it("picks the most recently active course, so dropping a recent visit changes the answer", () => {
    const state = seed();
    const withoutVisit = { ...state, lessonProgress: state.lessonProgress.filter((p) => p.completedAt !== null) };
    const result = getContinueLearning(catalogIndex, withoutVisit)!;
    // Web's latest activity is now a completion 15 days ago; Habits was active 2 days ago.
    expect(result.course.slug).toBe("productive-learning-habits");
    expect(result.lesson.id).toBe("productive-learning-habits-m2-l1");
  });

  it("starts a course that was enrolled in but never opened, from its first lesson", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      enrollments: [{ courseId: "course-visual-design-basics", enrolledAt: "2026-12-01T00:00:00.000Z" }],
    };
    const result = getContinueLearning(catalogIndex, state)!;
    expect(result.lesson.id).toBe("visual-design-basics-m1-l1");
    expect(result.isResume).toBe(false);
  });

  it("returns null when nothing is enrolled or everything is finished", () => {
    expect(getContinueLearning(catalogIndex, createEmptyLearnerState())).toBeNull();
    const state = seed();
    const onlyFinished = {
      ...state,
      enrollments: state.enrollments.filter((e) => e.courseId === "course-data-literacy"),
    };
    expect(getContinueLearning(catalogIndex, onlyFinished)).toBeNull();
  });
});

describe("getLearnerMetrics", () => {
  it("counts courses and lessons for the seeded learner", () => {
    const metrics = getLearnerMetrics(catalogIndex, seed());
    expect(metrics).toMatchObject({ activeCourses: 3, completedCourses: 1, lessonsCompleted: 15 });
  });

  it("sums the estimated minutes of completed lessons only", () => {
    const state = seed();
    const expected = state.lessonProgress
      .filter((p) => p.completedAt !== null)
      .reduce((total, p) => total + catalogIndex.lessonById.get(p.lessonId)!.estimatedMinutes, 0);
    expect(getLearnerMetrics(catalogIndex, state).minutesLearned).toBe(expected);
  });

  it("is all zeros for a clean state", () => {
    expect(getLearnerMetrics(catalogIndex, createEmptyLearnerState())).toEqual({
      activeCourses: 0,
      completedCourses: 0,
      lessonsCompleted: 0,
      minutesLearned: 0,
    });
  });
});

describe("getWeeklyActivity", () => {
  // Local-time dates, so the tests do not depend on the machine's timezone.
  const today = new Date(2026, 11, 8, 15, 0, 0);
  const completion = (id: string, when: Date, minutes?: number): LearningActivity => ({
    id,
    type: "lesson_completed",
    courseId: "course-web-foundations",
    lessonId: "web-foundations-m1-l1",
    occurredAt: when.toISOString(),
    durationMinutes: minutes,
  });
  const withActivity = (activity: LearningActivity[], goal = 100): LearnerState => ({
    ...createEmptyLearnerState(),
    preferences: { displayName: "Sam", weeklyGoalMinutes: goal },
    activity,
  });

  it("returns 7 local days, oldest first, ending today", () => {
    const { days } = getWeeklyActivity(withActivity([]), today);
    expect(days.map((d) => d.date)).toEqual([
      "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08",
    ]);
    expect(days.every((d) => d.minutes === 0)).toBe(true);
  });

  it("adds up minutes per day and in total", () => {
    const state = withActivity([
      completion("a", new Date(2026, 11, 8, 9, 0), 30),
      completion("b", new Date(2026, 11, 8, 23, 59), 10),
      completion("c", new Date(2026, 11, 7, 12, 0), 20),
    ]);
    const week = getWeeklyActivity(state, today);
    expect(week.days.at(-1)).toEqual({ date: "2026-12-08", minutes: 40 });
    expect(week.days.at(-2)).toEqual({ date: "2026-12-07", minutes: 20 });
    expect(week.totalMinutes).toBe(60);
  });

  it("includes the oldest day of the window and excludes the day before it", () => {
    const state = withActivity([
      completion("in", new Date(2026, 11, 2, 0, 0, 0), 15),
      completion("out", new Date(2026, 11, 1, 23, 59, 59), 99),
    ]);
    expect(getWeeklyActivity(state, today).totalMinutes).toBe(15);
  });

  it("ignores other activity types, missing durations, and other days in the future", () => {
    const state = withActivity([
      { id: "n", type: "note_added", courseId: "course-web-foundations", lessonId: "web-foundations-m1-l1", occurredAt: today.toISOString(), durationMinutes: 50 },
      completion("nodur", today, undefined),
      completion("future", new Date(2026, 11, 9, 8, 0), 40),
    ]);
    expect(getWeeklyActivity(state, today).totalMinutes).toBe(0);
  });

  it("reports the goal, and whether it was reached", () => {
    const state = withActivity([completion("a", today, 60)], 60);
    expect(getWeeklyActivity(state, today)).toMatchObject({ goalMinutes: 60, totalMinutes: 60, goalReached: true });
    expect(getWeeklyActivity(withActivity([completion("a", today, 59)], 60), today).goalReached).toBe(false);
  });

  it("formats local date keys with zero padding", () => {
    expect(toLocalDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("finds this week's minutes in the seeded learner", () => {
    const week = getWeeklyActivity(seed(), NOW);
    expect(week.totalMinutes).toBeGreaterThan(0);
    expect(week.goalMinutes).toBe(150);
  });
});

describe("getActivePaths", () => {
  it("lists paths with an enrolled course that are not finished, with the next step", () => {
    const active = getActivePaths(catalogIndex, seed());
    expect(active.map((a) => a.path.slug)).toEqual(["frontend-starter", "data-thinking", "organized-learner"]);
    const frontend = active[0];
    expect(frontend.progress.completedLessons).toBe(5);
    expect(frontend.next?.lesson.id).toBe("web-foundations-m3-l1");
    const data = active[1];
    expect(data.next?.course.slug).toBe("machine-learning-concepts");
  });

  it("is empty for a clean state", () => {
    expect(getActivePaths(catalogIndex, createEmptyLearnerState())).toEqual([]);
  });

  it("drops a path once every lesson in it is complete", () => {
    const path = getPathBySlug(catalogIndex, "frontend-starter")!;
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      enrollments: [
        { courseId: "course-web-foundations", enrolledAt: "2026-12-01T00:00:00.000Z" },
        { courseId: "course-typescript-essentials", enrolledAt: "2026-12-01T00:00:00.000Z" },
      ],
      lessonProgress: getPathLessonIds(catalogIndex, path).map((lessonId) => ({
        lessonId,
        completedAt: "2026-12-05T00:00:00.000Z",
        lastVisitedAt: "2026-12-05T00:00:00.000Z",
      })),
    };
    expect(getActivePaths(catalogIndex, state).map((a) => a.path.slug)).not.toContain("frontend-starter");
  });
});

describe("getRecentActivity", () => {
  it("returns the newest entries first, up to the limit", () => {
    const items = getRecentActivity(catalogIndex, seed(), 5);
    expect(items).toHaveLength(5);
    const times = items.map((i) => Date.parse(i.occurredAt));
    expect([...times].sort((a, b) => b - a)).toEqual(times);
  });

  it("resolves course and lesson titles", () => {
    const completed = getRecentActivity(catalogIndex, seed(), 20).find((i) => i.type === "lesson_completed")!;
    expect(completed.courseTitle).not.toBe("");
    expect(completed.lessonTitle).not.toBeNull();
    const enrolled = getRecentActivity(catalogIndex, seed(), 20).find((i) => i.type === "enrolled")!;
    expect(enrolled.lessonTitle).toBeNull();
  });

  it("puts a just-recorded entry first when timestamps tie", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      activity: [
        { id: "first", type: "enrolled", courseId: "course-web-foundations", occurredAt: "2026-12-08T10:00:00.000Z" },
        { id: "second", type: "enrolled", courseId: "course-data-literacy", occurredAt: "2026-12-08T10:00:00.000Z" },
      ],
    };
    expect(getRecentActivity(catalogIndex, state).map((i) => i.id)).toEqual(["second", "first"]);
  });

  it("skips entries whose course no longer exists", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      activity: [{ id: "ghost", type: "enrolled", courseId: "course-ghost", occurredAt: "2026-12-08T10:00:00.000Z" }],
    };
    expect(getRecentActivity(catalogIndex, state)).toEqual([]);
  });
});
