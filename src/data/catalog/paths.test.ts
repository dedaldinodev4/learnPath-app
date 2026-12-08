import { describe, expect, it } from "vitest";
import {
  getCourseLessonIds,
  getPathBySlug,
  getPathCourses,
  getPathLessonIds,
  getPathStages,
} from "@/domain/catalog";
import {
  calculateProgress,
  findNextIncompleteLessonId,
} from "@/domain/progress";
import { catalogIndex } from "./index";

const frontend = getPathBySlug(catalogIndex, "frontend-starter")!;

describe("learning path selectors (real catalog)", () => {
  it("finds paths by slug and returns undefined for unknown slugs", () => {
    expect(frontend.id).toBe("path-frontend-starter");
    expect(getPathBySlug(catalogIndex, "nope")).toBeUndefined();
  });

  it("returns stages and courses in path order", () => {
    expect(getPathStages(catalogIndex, frontend).map((s) => s.order)).toEqual([1, 2]);
    expect(getPathCourses(catalogIndex, frontend).map((c) => c.slug)).toEqual([
      "web-foundations",
      "typescript-essentials",
    ]);
  });

  it("lists every lesson of every course in order", () => {
    const [first, second] = getPathCourses(catalogIndex, frontend);
    expect(getPathLessonIds(catalogIndex, frontend)).toEqual([
      ...getCourseLessonIds(catalogIndex, first),
      ...getCourseLessonIds(catalogIndex, second),
    ]);
  });

  it("derives path progress and the next step from completed lessons", () => {
    const [first, second] = getPathCourses(catalogIndex, frontend);
    const pathLessonIds = getPathLessonIds(catalogIndex, frontend);
    const firstCourseLessonIds = getCourseLessonIds(catalogIndex, first);

    const afterFirstCourse = new Set(firstCourseLessonIds);
    const partial = calculateProgress(pathLessonIds, afterFirstCourse);
    expect(partial.completedLessons).toBe(firstCourseLessonIds.length);
    expect(partial.percent).toBeGreaterThan(0);
    expect(partial.percent).toBeLessThan(100);
    expect(partial.isComplete).toBe(false);
    expect(findNextIncompleteLessonId(pathLessonIds, afterFirstCourse)).toBe(
      getCourseLessonIds(catalogIndex, second)[0],
    );

    const all = calculateProgress(pathLessonIds, new Set(pathLessonIds));
    expect(all).toMatchObject({ percent: 100, isComplete: true });
  });

  it("gives every path stages that resolve to real courses", () => {
    for (const path of catalogIndex.catalog.paths) {
      expect(getPathCourses(catalogIndex, path).length).toBeGreaterThan(0);
    }
  });
});
