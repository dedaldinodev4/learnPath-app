import { describe, expect, it } from "vitest";
import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import { createEmptyLearnerState, validateLearnerState, type LearnerState } from "@/domain/learner";
import { enrollInCourse } from "@/domain/learner-actions";
import { completeLesson, uncompleteLesson, visitLesson } from "./lesson-actions";
import { getEnrolledCourseSummaries, getWeeklyActivity } from "@/domain/learner-selectors";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const LATER = new Date("2026-12-08T13:30:00.000Z");
const seed = () => createSeedLearnerState(catalogIndex, NOW);
const valid = (state: LearnerState) => expect(validateLearnerState(state, catalogIndex)).toEqual([]);
const entry = (state: LearnerState, lessonId: string) => state.lessonProgress.find((p) => p.lessonId === lessonId);

// Seeded learner: web-foundations enrolled, m3-l1 visited but not completed, m3-l2 untouched.
const OPEN = "web-foundations-m3-l1";
const UNTOUCHED = "web-foundations-m3-l2";
const NOT_ENROLLED = "typescript-essentials-m1-l1";

describe("visitLesson", () => {
  it("adds a visited-only entry for a lesson not opened before", () => {
    const next = visitLesson(seed(), catalogIndex, UNTOUCHED, LATER);
    expect(entry(next, UNTOUCHED)).toEqual({ lessonId: UNTOUCHED, completedAt: null, lastVisitedAt: LATER.toISOString() });
    valid(next);
  });

  it("updates the visit time of a lesson that was already opened", () => {
    const next = visitLesson(seed(), catalogIndex, OPEN, LATER);
    expect(entry(next, OPEN)?.lastVisitedAt).toBe(LATER.toISOString());
    expect(entry(next, OPEN)?.completedAt).toBeNull();
    expect(next.lessonProgress).toHaveLength(seed().lessonProgress.length);
  });

  it("never changes completion, and keeps lastVisitedAt at or after completedAt", () => {
    const state = seed();
    const done = entry(state, "web-foundations-m1-l1")!;
    const past = new Date(Date.parse(done.completedAt!) - 60_000); // clock went backwards
    const next = visitLesson(state, catalogIndex, "web-foundations-m1-l1", past);
    expect(entry(next, "web-foundations-m1-l1")).toMatchObject({ completedAt: done.completedAt, lastVisitedAt: done.lastVisitedAt });
    valid(next);
  });

  it("is a no-op (same object) for a course the learner is not enrolled in, or an unknown lesson", () => {
    const state = seed();
    expect(visitLesson(state, catalogIndex, NOT_ENROLLED, LATER)).toBe(state);
    expect(visitLesson(state, catalogIndex, "ghost", LATER)).toBe(state);
  });

  it("leaves the activity log untouched", () => {
    const state = seed();
    expect(visitLesson(state, catalogIndex, UNTOUCHED, LATER).activity).toBe(state.activity);
  });
});

describe("completeLesson", () => {
  it("marks the lesson complete, sets the visit time, and logs the study minutes", () => {
    const next = completeLesson(seed(), catalogIndex, OPEN, LATER);
    const lesson = catalogIndex.lessonById.get(OPEN)!;
    expect(entry(next, OPEN)).toEqual({ lessonId: OPEN, completedAt: LATER.toISOString(), lastVisitedAt: LATER.toISOString() });
    expect(next.activity.at(-1)).toMatchObject({
      type: "lesson_completed",
      lessonId: OPEN,
      courseId: "course-web-foundations",
      durationMinutes: lesson.estimatedMinutes,
      occurredAt: LATER.toISOString(),
    });
    valid(next);
  });

  it("works for a lesson that was never opened", () => {
    const next = completeLesson(seed(), catalogIndex, UNTOUCHED, LATER);
    expect(entry(next, UNTOUCHED)?.completedAt).toBe(LATER.toISOString());
    valid(next);
  });

  it("is idempotent: completing twice returns the same object", () => {
    const once = completeLesson(seed(), catalogIndex, OPEN, LATER);
    expect(completeLesson(once, catalogIndex, OPEN, new Date(LATER.getTime() + 1000))).toBe(once);
  });

  it("is a no-op when not enrolled or the lesson is unknown", () => {
    const state = seed();
    expect(completeLesson(state, catalogIndex, NOT_ENROLLED, LATER)).toBe(state);
    expect(completeLesson(state, catalogIndex, "ghost", LATER)).toBe(state);
  });

  it("does not mutate the previous state", () => {
    const before = seed();
    const progressRef = before.lessonProgress;
    completeLesson(before, catalogIndex, OPEN, LATER);
    expect(before.lessonProgress).toBe(progressRef);
    expect(entry(before, OPEN)?.completedAt).toBeNull();
  });

  it("finishing the last lesson completes the course", () => {
    let state = seed();
    for (const id of ["web-foundations-m3-l1", "web-foundations-m3-l2", "web-foundations-m3-l3"]) {
      state = completeLesson(state, catalogIndex, id, LATER);
    }
    const web = getEnrolledCourseSummaries(catalogIndex, state).find((s) => s.course.slug === "web-foundations")!;
    expect(web.status).toBe("completed");
    valid(state);
  });

  it("works end to end from a clean state: enroll, then complete", () => {
    const enrolled = enrollInCourse(createEmptyLearnerState(), catalogIndex, "course-typescript-essentials", NOW);
    const next = completeLesson(enrolled, catalogIndex, NOT_ENROLLED, LATER);
    expect(entry(next, NOT_ENROLLED)?.completedAt).toBe(LATER.toISOString());
    valid(next);
  });
});

describe("uncompleteLesson", () => {
  it("clears completion but keeps the visit", () => {
    const done = completeLesson(seed(), catalogIndex, OPEN, LATER);
    const next = uncompleteLesson(done, OPEN);
    expect(entry(next, OPEN)).toEqual({ lessonId: OPEN, completedAt: null, lastVisitedAt: LATER.toISOString() });
    valid(next);
  });

  it("removes the matching activity so study time is not counted", () => {
    const done = completeLesson(seed(), catalogIndex, OPEN, LATER);
    const next = uncompleteLesson(done, OPEN);
    expect(next.activity).toHaveLength(seed().activity.length);
    expect(next.activity.some((a) => a.lessonId === OPEN && a.type === "lesson_completed")).toBe(false);
  });

  it("only removes the one lesson's activity", () => {
    const state = seed();
    const next = uncompleteLesson(state, "web-foundations-m1-l1");
    expect(next.activity).toHaveLength(state.activity.length - 1);
    expect(next.activity.filter((a) => a.type === "lesson_completed")).toHaveLength(
      state.activity.filter((a) => a.type === "lesson_completed").length - 1,
    );
  });

  it("is a no-op when the lesson is not complete or has no progress", () => {
    const state = seed();
    expect(uncompleteLesson(state, OPEN)).toBe(state);
    expect(uncompleteLesson(state, UNTOUCHED)).toBe(state);
  });

  it("toggling does not double-count weekly minutes", () => {
    const now = new Date(2026, 11, 8, 15, 0, 0);
    const base = createSeedLearnerState(catalogIndex, now);
    const baseline = getWeeklyActivity(base, now).totalMinutes;
    const minutes = catalogIndex.lessonById.get(OPEN)!.estimatedMinutes;

    let state = completeLesson(base, catalogIndex, OPEN, now);
    expect(getWeeklyActivity(state, now).totalMinutes).toBe(baseline + minutes);
    state = uncompleteLesson(state, OPEN);
    expect(getWeeklyActivity(state, now).totalMinutes).toBe(baseline);
    state = completeLesson(state, catalogIndex, OPEN, new Date(now.getTime() + 5000));
    expect(getWeeklyActivity(state, now).totalMinutes).toBe(baseline + minutes);
    valid(state);
  });
});
