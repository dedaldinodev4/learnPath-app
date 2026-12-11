import { describe, expect, it } from "vitest";

import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import { createEmptyLearnerState, validateLearnerState } from "./learner";
import { enrollInCourse, isEnrolled } from "./learner-actions";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const LATER = new Date("2026-12-09T08:30:00.000Z");

describe("enrollInCourse", () => {
  it("adds an enrollment and an 'enrolled' activity entry", () => {
    const next = enrollInCourse(createEmptyLearnerState(), catalogIndex, "course-web-foundations", NOW);
    expect(next.enrollments).toEqual([
      { courseId: "course-web-foundations", enrolledAt: "2026-12-08T12:00:00.000Z" },
    ]);
    expect(next.activity).toEqual([
      {
        id: "activity-enroll-course-web-foundations",
        type: "enrolled",
        courseId: "course-web-foundations",
        occurredAt: "2026-12-08T12:00:00.000Z",
      },
    ]);
  }); 

  it("produces a state that is consistent with the catalog", () => {
    const seeded = createSeedLearnerState(catalogIndex, NOW);
    const next = enrollInCourse(seeded, catalogIndex, "course-typescript-essentials", LATER);
    expect(validateLearnerState(next, catalogIndex)).toEqual([]);
    expect(next.enrollments).toHaveLength(seeded.enrollments.length + 1);
  });

  it("does not mutate the previous state", () => {
    const before = createEmptyLearnerState();
    enrollInCourse(before, catalogIndex, "course-web-foundations", NOW);
    expect(before.enrollments).toEqual([]);
    expect(before.activity).toEqual([]);
  });

  it("returns the same object when already enrolled", () => {
    const enrolled = enrollInCourse(createEmptyLearnerState(), catalogIndex, "course-web-foundations", NOW);
    expect(enrollInCourse(enrolled, catalogIndex, "course-web-foundations", LATER)).toBe(enrolled);
  });

  it("returns the same object for an unknown course", () => {
    const state = createEmptyLearnerState();
    expect(enrollInCourse(state, catalogIndex, "course-ghost", NOW)).toBe(state);
  });

  it("keeps other learner data untouched", () => {
    const seeded = createSeedLearnerState(catalogIndex, NOW);
    const next = enrollInCourse(seeded, catalogIndex, "course-typescript-essentials", LATER);
    expect(next.preferences).toBe(seeded.preferences);
    expect(next.lessonProgress).toBe(seeded.lessonProgress);
    expect(next.notes).toBe(seeded.notes);
  });
});

describe("isEnrolled", () => {
  it("reflects enrollments", () => {
    const seeded = createSeedLearnerState(catalogIndex, NOW);
    expect(isEnrolled(seeded, "course-web-foundations")).toBe(true);
    expect(isEnrolled(seeded, "course-typescript-essentials")).toBe(false);
  });
});
