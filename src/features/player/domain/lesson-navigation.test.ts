import { describe, expect, it } from "vitest";
import { catalogIndex } from "@/data/catalog";
import { getCourseBySlug, getCourseLessonIds } from "@/domain/catalog";
import { getLessonNavigation } from "./lesson-navigation";

const course = getCourseBySlug(catalogIndex, "web-foundations")!;

describe("getLessonNavigation", () => {
  it("has no previous lesson at the start of a course", () => {
    expect(getLessonNavigation(catalogIndex, course, "web-foundations-m1-l1")).toMatchObject({
      previous: null,
      position: 1,
      total: 8,
    });
  });

  it("has no next lesson at the end of a course", () => {
    const nav = getLessonNavigation(catalogIndex, course, "web-foundations-m3-l3")!;
    expect(nav.next).toBeNull();
    expect(nav.previous?.id).toBe("web-foundations-m3-l2");
    expect(nav.position).toBe(8);
  });

  it("crosses module boundaries in both directions", () => {
    const nav = getLessonNavigation(catalogIndex, course, "web-foundations-m2-l1")!;
    expect(nav.previous?.id).toBe("web-foundations-m1-l2");
    const last = getLessonNavigation(catalogIndex, course, "web-foundations-m1-l2")!;
    expect(last.next?.id).toBe("web-foundations-m2-l1");
  });

  it("walks the whole course in order via next", () => {
    const visited: string[] = [];
    let current = getLessonNavigation(catalogIndex, course, "web-foundations-m1-l1");
    while (current) {
      const lessonId = getCourseLessonIds(catalogIndex, course)[current.position - 1];
      visited.push(lessonId);
      current = current.next ? getLessonNavigation(catalogIndex, course, current.next.id) : null;
    }
    expect(visited).toEqual(getCourseLessonIds(catalogIndex, course));
  });

  it("returns null for a lesson from another course or an unknown lesson", () => {
    expect(getLessonNavigation(catalogIndex, course, "data-literacy-m1-l1")).toBeNull();
    expect(getLessonNavigation(catalogIndex, course, "nope")).toBeNull();
  });
});
