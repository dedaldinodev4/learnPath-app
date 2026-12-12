import { describe, expect, it } from "vitest";
import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import { getCourseBySlug } from "./catalog";
import { createEmptyLearnerState, type LearnerState } from "./learner";
import { getResumeLesson } from "./resume";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const seed = () => createSeedLearnerState(catalogIndex, NOW);
const resumeFor = (state: LearnerState, slug: string) =>
  getResumeLesson(catalogIndex, state, getCourseBySlug(catalogIndex, slug)!);

describe("getResumeLesson", () => {
  it("resumes a lesson that was opened but not finished", () => {
    expect(resumeFor(seed(), "web-foundations")).toMatchObject({
      isResume: true,
      lesson: { id: "web-foundations-m3-l1" },
    });
  });

  it("falls back to the next lesson in order when nothing was left open", () => {
    expect(resumeFor(seed(), "productive-learning-habits")).toMatchObject({
      isResume: false,
      lesson: { id: "productive-learning-habits-m2-l1" },
    });
  });

  it("starts a course that was never opened at its first lesson", () => {
    expect(resumeFor(seed(), "visual-design-basics")).toMatchObject({
      isResume: false,
      lesson: { id: "visual-design-basics-m1-l1" },
    });
  });

  it("returns null for a finished course", () => {
    expect(resumeFor(seed(), "data-literacy")).toBeNull();
  });

  it("works for a course the learner has no progress in at all", () => {
    expect(resumeFor(createEmptyLearnerState(), "web-foundations")?.lesson.id).toBe("web-foundations-m1-l1");
  });

  it("picks the most recently opened of several unfinished lessons", () => {
    const state: LearnerState = {
      ...seed(),
      lessonProgress: [
        ...seed().lessonProgress,
        { lessonId: "web-foundations-m3-l3", completedAt: null, lastVisitedAt: new Date(NOW.getTime() + 60_000).toISOString() },
      ],
    };
    expect(resumeFor(state, "web-foundations")?.lesson.id).toBe("web-foundations-m3-l3");
  });

  it("ignores visits to lessons of other courses", () => {
    const state: LearnerState = {
      ...createEmptyLearnerState(),
      lessonProgress: [{ lessonId: "data-literacy-m1-l1", completedAt: null, lastVisitedAt: NOW.toISOString() }],
    };
    expect(resumeFor(state, "web-foundations")?.lesson.id).toBe("web-foundations-m1-l1");
  });
});
