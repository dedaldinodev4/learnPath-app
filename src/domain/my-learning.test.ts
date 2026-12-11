import { describe, expect, it } from "vitest";

import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import { getEnrolledCourseSummaries } from "./learner-selectors";
import { getMyLearningCounts, selectMyLearningCourses } from "./my-learning";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const summaries = getEnrolledCourseSummaries(catalogIndex, createSeedLearnerState(catalogIndex, NOW));
const slugs = (list: { course: { slug: string } }[]) => list.map((s) => s.course.slug);

describe("getMyLearningCounts", () => {
  it("counts unfinished courses (including not started) as active", () => {
    expect(getMyLearningCounts(summaries)).toEqual({ active: 3, completed: 1 });
  }); 

  it("is zero for no enrollments", () => {
    expect(getMyLearningCounts([])).toEqual({ active: 0, completed: 0 });
  });
});

describe("selectMyLearningCourses", () => {
  it("returns only unfinished courses for the active view, newest activity first", () => {
    // Habits and Design tie on time, so the title decides: P before V.
    expect(slugs(selectMyLearningCourses(summaries, "active"))).toEqual([
      "web-foundations",
      "productive-learning-habits",
      "visual-design-basics",
    ]);
  });

  it("returns only finished courses for the completed view", () => {
    expect(slugs(selectMyLearningCourses(summaries, "completed"))).toEqual(["data-literacy"]);
  });

  it("puts a course that was just enrolled in first among the active ones", () => {
    const fresh = {
      ...summaries.find((s) => s.course.slug === "visual-design-basics")!,
      lastActivityAt: "2026-12-08T12:30:00.000Z",
    };
    const others = summaries.filter((s) => s.course.slug !== "visual-design-basics");
    expect(slugs(selectMyLearningCourses([...others, fresh], "active"))[0]).toBe("visual-design-basics");
  });

  it("does not mutate its input and is stable between calls", () => {
    const before = slugs(summaries);
    const first = selectMyLearningCourses(summaries, "active");
    expect(slugs(summaries)).toEqual(before);
    expect(slugs(selectMyLearningCourses(summaries, "active"))).toEqual(slugs(first));
  });

  it("returns an empty list when a view has no courses", () => {
    expect(selectMyLearningCourses([], "active")).toEqual([]);
    expect(selectMyLearningCourses(summaries.filter((s) => s.status !== "completed"), "completed")).toEqual([]);
  });
});
