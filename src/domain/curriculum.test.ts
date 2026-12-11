import { describe, expect, it } from "vitest";

import { catalogIndex } from "@/data/catalog";
import { getCourseBySlug, getCourseLessonIds } from "./catalog";
import { getCourseCurriculum } from "./curriculum";

const course = getCourseBySlug(catalogIndex, "web-foundations")!;
 
describe("getCourseCurriculum", () => {
  const curriculum = getCourseCurriculum(catalogIndex, course);

  it("groups lessons by module in curriculum order", () => {
    expect(curriculum.map((m) => m.module.id)).toEqual([
      "web-foundations-m1",
      "web-foundations-m2",
      "web-foundations-m3",
    ]);
    expect(curriculum.map((m) => m.lessons.length)).toEqual([2, 3, 3]);
    expect(curriculum[1].lessons.map((l) => l.order)).toEqual([1, 2, 3]);
  });

  it("flattens back to the same lesson order as getCourseLessonIds", () => {
    const flattened = curriculum.flatMap((m) => m.lessons.map((l) => l.id));
    expect(flattened).toEqual(getCourseLessonIds(catalogIndex, course));
  });

  it("sums each module's minutes, and the modules sum to the course total", () => {
    for (const entry of curriculum) {
      expect(entry.estimatedMinutes).toBe(
        entry.lessons.reduce((total, lesson) => total + lesson.estimatedMinutes, 0),
      );
    }
    expect(curriculum.reduce((total, m) => total + m.estimatedMinutes, 0)).toBe(
      course.estimatedMinutes,
    );
  });

  it("works for every course in the catalog", () => {
    for (const c of catalogIndex.catalog.courses) {
      const entries = getCourseCurriculum(catalogIndex, c);
      expect(entries.length).toBe(c.moduleIds.length);
      expect(entries.reduce((total, m) => total + m.estimatedMinutes, 0)).toBe(c.estimatedMinutes);
    }
  });

  it("skips lessons that are missing instead of throwing", () => {
    const withoutOne = new Map(catalogIndex.lessonById);
    withoutOne.delete("web-foundations-m1-l1");
    const broken = { ...catalogIndex, lessonById: withoutOne };
    const entries = getCourseCurriculum(broken, course);
    expect(entries[0].lessons.map((l) => l.id)).toEqual(["web-foundations-m1-l2"]);
  });
});
