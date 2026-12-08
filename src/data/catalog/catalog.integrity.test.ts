import { describe, expect, it } from "vitest";
import { getCourseLessons } from "@/domain/catalog";
import { validateCatalog } from "@/domain/catalog-validation";
import { catalog, catalogIndex } from "./index";

const URL_SAFE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe("mock catalog integrity", () => {
  it("has no relationship, ordering, or total problems", () => {
    expect(validateCatalog(catalog)).toEqual([]);
  });

  it("meets the minimum demo size from the brief", () => {
    expect(catalog.courses.length).toBeGreaterThanOrEqual(6);
    expect(catalog.paths.length).toBeGreaterThanOrEqual(3);
  });

  it("has at least one course in every category", () => {
    for (const category of catalog.categories) {
      const count = catalog.courses.filter((c) => c.categoryId === category.id).length;
      expect(count, `category ${category.id}`).toBeGreaterThanOrEqual(1);
    }
  });

  it("uses URL-safe slugs and IDs for routable entities", () => {
    for (const course of catalog.courses) expect(course.slug).toMatch(URL_SAFE);
    for (const lesson of catalog.lessons) expect(lesson.id).toMatch(URL_SAFE);
    for (const path of catalog.paths) expect(path.slug).toMatch(URL_SAFE);
  });

  it("gives every course several modules and enough lessons to navigate", () => {
    for (const course of catalog.courses) {
      expect(course.moduleIds.length).toBeGreaterThanOrEqual(3);
      expect(getCourseLessons(catalogIndex, course).length).toBeGreaterThanOrEqual(6);
    }
  });

  it("never uses remote cover image URLs", () => {
    for (const course of catalog.courses) {
      expect(course.coverImage === null || course.coverImage.startsWith("/")).toBe(true);
    }
  });
});
