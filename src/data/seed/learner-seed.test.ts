import { describe, expect, it } from "vitest";
import { getCourseBySlug, getCourseLessonIds } from "@/domain/catalog";
import { validateLearnerState } from "@/domain/learner";
import {
  calculateProgress,
  findNextIncompleteLessonId,
  getCompletedLessonIds,
} from "@/domain/progress";
import { catalogIndex } from "../catalog";
import { createSeedLearnerState } from "./learner-seed";

const NOW = new Date("2026-12-08T12:00:00.000Z");
 
function courseProgress(slug: string) {
  const course = getCourseBySlug(catalogIndex, slug)!;
  const state = createSeedLearnerState(catalogIndex, NOW);
  return calculateProgress(
    getCourseLessonIds(catalogIndex, course),
    getCompletedLessonIds(state.lessonProgress),
  );
}

describe("seeded learner state", () => {
  it("is consistent with the catalog", () => {
    expect(validateLearnerState(createSeedLearnerState(catalogIndex, NOW), catalogIndex)).toEqual([]);
  });

  it("is deterministic for a given clock", () => {
    expect(createSeedLearnerState(catalogIndex, NOW)).toEqual(
      createSeedLearnerState(catalogIndex, NOW),
    );
  });

  it("stays consistent whatever the current time is", () => {
    for (const iso of ["2027-06-01T00:00:00.000Z", "2026-12-31T23:59:59.000Z"]) {
      const state = createSeedLearnerState(catalogIndex, new Date(iso));
      expect(validateLearnerState(state, catalogIndex)).toEqual([]);
    }
  });

  it("covers in-progress, completed, and not-started courses", () => {
    expect(courseProgress("web-foundations")).toMatchObject({ completedLessons: 5, totalLessons: 8, isComplete: false });
    expect(courseProgress("data-literacy")).toMatchObject({ completedLessons: 8, totalLessons: 8, percent: 100, isComplete: true });
    expect(courseProgress("productive-learning-habits")).toMatchObject({ completedLessons: 2, totalLessons: 8 });
    expect(courseProgress("visual-design-basics")).toMatchObject({ completedLessons: 0, percent: 0 });
  });

  it("enrolls in a course the learner has not started", () => {
    const state = createSeedLearnerState(catalogIndex, NOW);
    expect(state.enrollments.map((e) => e.courseId)).toContain("course-visual-design-basics");
  });

  it("makes the next web lesson the most recently visited and still incomplete", () => {
    const state = createSeedLearnerState(catalogIndex, NOW);
    const latest = [...state.lessonProgress].sort((a, b) => b.lastVisitedAt.localeCompare(a.lastVisitedAt))[0];
    expect(latest.lessonId).toBe("web-foundations-m3-l1");
    expect(latest.completedAt).toBeNull();

    const web = getCourseBySlug(catalogIndex, "web-foundations")!;
    expect(
      findNextIncompleteLessonId(
        getCourseLessonIds(catalogIndex, web),
        getCompletedLessonIds(state.lessonProgress),
      ),
    ).toBe("web-foundations-m3-l1");
  });

  it("has activity in the last 7 days, sorted oldest to newest with unique IDs", () => {
    const state = createSeedLearnerState(catalogIndex, NOW);
    const weekAgo = NOW.getTime() - 7 * 24 * 60 * 60 * 1000;
    const recent = state.activity.filter((a) => Date.parse(a.occurredAt) >= weekAgo);
    expect(recent.length).toBeGreaterThan(0);

    const times = state.activity.map((a) => a.occurredAt);
    expect([...times].sort()).toEqual(times);
    expect(new Set(state.activity.map((a) => a.id)).size).toBe(state.activity.length);
  });

  it("records one completion activity per completed lesson", () => {
    const state = createSeedLearnerState(catalogIndex, NOW);
    const completedCount = state.lessonProgress.filter((p) => p.completedAt !== null).length;
    const completionActivities = state.activity.filter((a) => a.type === "lesson_completed");
    expect(completionActivities).toHaveLength(completedCount);
  });

  it("throws a clear error if the seed references a lesson that does not exist", () => {
    const brokenIndex = { ...catalogIndex, lessonById: new Map() };
    expect(() => createSeedLearnerState(brokenIndex, NOW)).toThrow(/unknown lesson/i);
  });
});
