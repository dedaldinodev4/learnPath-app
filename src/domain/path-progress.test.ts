import { describe, expect, it } from "vitest";
import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import { getPathBySlug, getPathLessonIds } from "./catalog";
import { createEmptyLearnerState, type LearnerState } from "./learner";
import { getPathProgress } from "./path-progress";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const seed = () => createSeedLearnerState(catalogIndex, NOW);
const path = (slug: string) => getPathBySlug(catalogIndex, slug)!;

describe("getPathProgress", () => {
  it("derives progress and the next step for the seeded learner", () => {
    const frontend = getPathProgress(catalogIndex, seed(), path("frontend-starter"));
    expect(frontend.progress).toMatchObject({ completedLessons: 5, totalLessons: 17, percent: 29 });
    expect(frontend.next?.lesson.id).toBe("web-foundations-m3-l1");
    expect(frontend.next?.course.slug).toBe("web-foundations");
    expect(frontend.isStarted).toBe(true);
  });

  it("moves the next step into the following course once the first is done", () => {
    const data = getPathProgress(catalogIndex, seed(), path("data-thinking"));
    expect(data.progress).toMatchObject({ completedLessons: 8, totalLessons: 16, percent: 50 });
    expect(data.next?.course.slug).toBe("machine-learning-concepts");
    expect(data.next?.lesson.id).toBe("machine-learning-concepts-m1-l1");
  });

  it("points an untouched path at its very first lesson and is not started", () => {
    const result = getPathProgress(catalogIndex, createEmptyLearnerState(), path("frontend-starter"));
    expect(result.progress).toMatchObject({ completedLessons: 0, percent: 0, isComplete: false });
    expect(result.next?.lesson.id).toBe("web-foundations-m1-l1");
    expect(result.isStarted).toBe(false);
  });

  it("counts enrolling in a path course as started, even with no lessons done", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      enrollments: [{ courseId: "course-typescript-essentials", enrolledAt: "2026-12-01T00:00:00.000Z" }],
    };
    expect(getPathProgress(catalogIndex, state, path("frontend-starter")).isStarted).toBe(true);
    expect(getPathProgress(catalogIndex, state, path("data-thinking")).isStarted).toBe(false);
  });

  it("is complete with no next step once every lesson is done", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      lessonProgress: getPathLessonIds(catalogIndex, path("frontend-starter")).map((lessonId) => ({
        lessonId,
        completedAt: "2026-12-05T00:00:00.000Z",
        lastVisitedAt: "2026-12-05T00:00:00.000Z",
      })),
    };
    const result = getPathProgress(catalogIndex, state, path("frontend-starter"));
    expect(result.progress).toMatchObject({ percent: 100, isComplete: true });
    expect(result.next).toBeNull();
  });
 
  it("works for every path in the catalog", () => {
    for (const p of catalogIndex.catalog.paths) {
      const result = getPathProgress(catalogIndex, seed(), p);
      expect(result.progress.totalLessons).toBeGreaterThan(0);
      expect(result.progress.percent).toBeLessThanOrEqual(100);
    }
  });
});
