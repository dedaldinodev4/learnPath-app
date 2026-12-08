import { describe, expect, it } from "vitest";

import {
  calculateProgress,
  findNextIncompleteLessonId,
  getCompletedLessonIds,
} from "./progress";
import type { LessonProgress } from "./types";

const done = (lessonId: string): LessonProgress => ({
  lessonId,
  completedAt: "2026-03-01T10:00:00.000Z",
  lastVisitedAt: "2026-03-01T10:00:00.000Z",
});

const visitedOnly = (lessonId: string): LessonProgress => ({
  lessonId,
  completedAt: null,
  lastVisitedAt: "2026-03-01T10:00:00.000Z",
});

describe("getCompletedLessonIds", () => {
  it("returns an empty set when there is no progress", () => {
    expect(getCompletedLessonIds([]).size).toBe(0);
  });

  it("ignores lessons that were only visited", () => {
    const ids = getCompletedLessonIds([done("a"), visitedOnly("b")]);
    expect([...ids]).toEqual(["a"]);
  });

  it("counts a lesson once even if it appears twice", () => {
    expect(getCompletedLessonIds([done("a"), done("a")]).size).toBe(1);
  });
});

describe("calculateProgress", () => {
  it("returns 0% and not complete for a course with no lessons", () => {
    expect(calculateProgress([], new Set())).toEqual({
      completedLessons: 0,
      totalLessons: 0,
      percent: 0,
      isComplete: false,
    });
  });

  it("returns 0% when nothing is completed", () => {
    const result = calculateProgress(["a", "b"], new Set());
    expect(result.percent).toBe(0);
    expect(result.isComplete).toBe(false);
  });

  it("floors partial progress instead of rounding up", () => {
    expect(calculateProgress(["a", "b", "c"], new Set(["a"])).percent).toBe(33);
    expect(calculateProgress(["a", "b", "c"], new Set(["a", "b"])).percent).toBe(
      66,
    );
  });

  it("returns 100% and complete only when every lesson is done", () => {
    const result = calculateProgress(["a", "b"], new Set(["a", "b"]));
    expect(result).toMatchObject({ percent: 100, isComplete: true });
  });

  it("never shows 100% before the last lesson is complete", () => {
    const lessonIds = Array.from({ length: 200 }, (_, i) => `lesson-${i}`);
    const almost = new Set(lessonIds.slice(0, 199));
    const result = calculateProgress(lessonIds, almost);
    expect(result.percent).toBe(99);
    expect(result.isComplete).toBe(false);
  });

  it("ignores completed IDs that are not in the curriculum", () => {
    const result = calculateProgress(["a", "b"], new Set(["a", "removed"]));
    expect(result.completedLessons).toBe(1);
    expect(result.totalLessons).toBe(2);
  });

  it("counts duplicate lesson IDs once", () => {
    const result = calculateProgress(["a", "a", "b"], new Set(["a"]));
    expect(result).toMatchObject({
      completedLessons: 1,
      totalLessons: 2,
      percent: 50,
    });
  });
});

describe("findNextIncompleteLessonId", () => {
  const ordered = ["a", "b", "c"];

  it("returns the first lesson when nothing is completed", () => {
    expect(findNextIncompleteLessonId(ordered, new Set())).toBe("a");
  });

  it("returns the first gap, not the last completed lesson + 1", () => {
    expect(findNextIncompleteLessonId(ordered, new Set(["a", "c"]))).toBe("b");
  });

  it("returns null when every lesson is completed", () => {
    expect(findNextIncompleteLessonId(ordered, new Set(ordered))).toBeNull();
  });

  it("returns null for an empty curriculum", () => {
    expect(findNextIncompleteLessonId([], new Set())).toBeNull();
  });
});
