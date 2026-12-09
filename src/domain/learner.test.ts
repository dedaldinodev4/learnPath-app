import { describe, expect, it } from "vitest";
import { catalogIndex } from "@/data/catalog";
import {
  DEFAULT_WEEKLY_GOAL_MINUTES,
  createEmptyLearnerState,
  validateLearnerState,
  type LearnerState,
} from "./learner";

const LESSON = "web-foundations-m1-l1";
const COURSE = "course-web-foundations";

/** A small valid state to break on purpose. */
function makeState(): LearnerState {
  return {
    preferences: { displayName: "Sam", weeklyGoalMinutes: 90 },
    enrollments: [{ courseId: COURSE, enrolledAt: "2026-03-01T09:00:00.000Z" }],
    lessonProgress: [
      {
        lessonId: LESSON,
        completedAt: "2026-03-02T09:00:00.000Z",
        lastVisitedAt: "2026-03-02T09:00:00.000Z",
      },
    ],
    notes: [
      {
        id: "note-1",
        courseId: COURSE,
        lessonId: LESSON,
        content: "A note",
        createdAt: "2026-03-02T09:05:00.000Z",
        updatedAt: "2026-03-02T09:05:00.000Z",
      },
    ],
    activity: [
      {
        id: "activity-1",
        type: "lesson_completed",
        courseId: COURSE,
        lessonId: LESSON,
        occurredAt: "2026-03-02T09:00:00.000Z",
        durationMinutes: 8,
      },
    ],
  };
}

function expectProblem(state: LearnerState, fragment: string) {
  const problems = validateLearnerState(state, catalogIndex);
  expect(problems.some((problem) => problem.includes(fragment))).toBe(true);
}

describe("createEmptyLearnerState", () => {
  it("is empty, has default preferences, and is valid", () => {
    const state = createEmptyLearnerState();
    expect(state.enrollments).toEqual([]);
    expect(state.lessonProgress).toEqual([]);
    expect(state.notes).toEqual([]);
    expect(state.activity).toEqual([]);
    expect(state.preferences.weeklyGoalMinutes).toBe(DEFAULT_WEEKLY_GOAL_MINUTES);
    expect(validateLearnerState(state, catalogIndex)).toEqual([]);
  });

  it("returns a fresh object each time", () => {
    expect(createEmptyLearnerState()).not.toBe(createEmptyLearnerState());
  });
});

describe("validateLearnerState", () => {
  it("accepts a consistent state", () => {
    expect(validateLearnerState(makeState(), catalogIndex)).toEqual([]);
  });

  it("rejects an empty display name and a non-positive weekly goal", () => {
    const base = makeState();
    expectProblem({ ...base, preferences: { displayName: "  ", weeklyGoalMinutes: 90 } }, "displayName");
    expectProblem({ ...base, preferences: { displayName: "Sam", weeklyGoalMinutes: 0 } }, "weeklyGoalMinutes");
  }); 

  it("rejects unknown and duplicate enrollments", () => {
    const base = makeState();
    expectProblem(
      { ...base, enrollments: [{ courseId: "course-ghost", enrolledAt: "2026-03-01T09:00:00.000Z" }] },
      "unknown course",
    );
    expectProblem(
      { ...base, enrollments: [...base.enrollments, ...base.enrollments] },
      "duplicate enrollment",
    );
  });

  it("rejects progress for an unknown lesson or a course that is not enrolled", () => {
    const base = makeState();
    expectProblem(
      { ...base, lessonProgress: [{ ...base.lessonProgress[0], lessonId: "ghost-lesson" }] },
      "unknown lesson",
    );
    expectProblem({ ...base, enrollments: [] }, "is not enrolled");
  });

  it("rejects duplicate progress entries", () => {
    const base = makeState();
    expectProblem(
      { ...base, lessonProgress: [...base.lessonProgress, ...base.lessonProgress] },
      "duplicate entry",
    );
  });

  it("rejects completion before enrollment and a visit before completion", () => {
    const base = makeState();
    expectProblem(
      { ...base, lessonProgress: [{ ...base.lessonProgress[0], completedAt: "2026-02-01T00:00:00.000Z", lastVisitedAt: "2026-02-01T00:00:00.000Z" }] },
      "completed before enrollment",
    );
    expectProblem(
      { ...base, lessonProgress: [{ ...base.lessonProgress[0], lastVisitedAt: "2026-03-01T12:00:00.000Z" }] },
      "lastVisitedAt is before completedAt",
    );
  });

  it("accepts a lesson that was visited but not completed", () => {
    const base = makeState();
    const visitedOnly = [{ lessonId: LESSON, completedAt: null, lastVisitedAt: "2026-03-02T09:00:00.000Z" }];
    expect(validateLearnerState({ ...base, lessonProgress: visitedOnly }, catalogIndex)).toEqual([]);
  });

  it("rejects notes with a wrong course, empty content, or reversed timestamps", () => {
    const base = makeState();
    expectProblem(
      { ...base, notes: [{ ...base.notes[0], courseId: "course-data-literacy" }] },
      "does not match lesson's course",
    );
    expectProblem({ ...base, notes: [{ ...base.notes[0], content: "   " }] }, "content must not be empty");
    expectProblem(
      { ...base, notes: [{ ...base.notes[0], updatedAt: "2026-03-01T00:00:00.000Z" }] },
      "updatedAt is before createdAt",
    );
  });

  it("rejects activity that needs a lesson but has none, or has a bad duration", () => {
    const base = makeState();
    const withoutLesson = {
      id: "activity-9",
      type: "lesson_completed" as const,
      courseId: COURSE,
      occurredAt: "2026-03-02T09:00:00.000Z",
    };
    expectProblem({ ...base, activity: [withoutLesson] }, "requires a lessonId");
    expectProblem(
      { ...base, activity: [{ ...base.activity[0], durationMinutes: 0 }] },
      "durationMinutes must be positive",
    );
  });

  it("accepts an enrolled activity without a lesson", () => {
    const base = makeState();
    const enrolled = [{ id: "activity-2", type: "enrolled" as const, courseId: COURSE, occurredAt: "2026-03-01T09:00:00.000Z" }];
    expect(validateLearnerState({ ...base, activity: enrolled }, catalogIndex)).toEqual([]);
  });
});
