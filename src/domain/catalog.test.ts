import { describe, expect, it } from "vitest";
import {
  buildCourse,
  type CourseSpec,
  type LessonSpec,
  type ModuleSpec,
} from "@/data/catalog/build";
import {
  createCatalogIndex,
  getCourseBySlug,
  getCourseLessonIds,
  getCourseLessons,
  getCourseModules,
  type Catalog,
} from "./catalog";
import { validateCatalog } from "./catalog-validation";

function lesson(title: string, estimatedMinutes: number): LessonSpec {
  return {
    title,
    summary: "Summary",
    contentType: "reading",
    estimatedMinutes,
    content: [{ type: "paragraph", text: "Text" }],
  };
}

function moduleSpec(title: string, lessons: LessonSpec[]): ModuleSpec {
  return { title, description: "Description", lessons };
}

function courseSpec(slug: string, modules: ModuleSpec[]): CourseSpec {
  return {
    slug,
    title: slug,
    description: "Description",
    shortDescription: "Short",
    categoryId: "cat",
    difficulty: "beginner",
    coverImage: null,
    instructor: { name: "Name", title: "Title", bio: "Bio" },
    learningOutcomes: ["Outcome"],
    prerequisites: [],
    publishedAt: "2026-01-01T00:00:00.000Z",
    featured: false,
    modules,
  };
}

/** A small valid catalog: alpha (2 modules, 3 lessons, 35 min) and beta (1 lesson, 15 min). */
function makeCatalog(): Catalog {
  const alpha = buildCourse(
    courseSpec("alpha", [
      moduleSpec("M1", [lesson("A1", 10), lesson("A2", 5)]),
      moduleSpec("M2", [lesson("A3", 20)]),
    ]),
  );
  const beta = buildCourse(courseSpec("beta", [moduleSpec("M1", [lesson("B1", 15)])]));

  return {
    categories: [{ id: "cat", name: "Category" }],
    courses: [alpha.course, beta.course],
    modules: [...alpha.modules, ...beta.modules],
    lessons: [...alpha.lessons, ...beta.lessons],
    paths: [
      {
        id: "path-one",
        slug: "one",
        title: "Path",
        description: "Description",
        level: "beginner",
        estimatedMinutes: 50,
        stageIds: ["path-one-s1"],
      },
    ],
    stages: [
      {
        id: "path-one-s1",
        pathId: "path-one",
        title: "Stage",
        description: "Description",
        courseIds: [alpha.course.id, beta.course.id],
        order: 1,
      },
    ],
  };
}

describe("buildCourse", () => {
  it("derives deterministic IDs and order from position", () => {
    const { course, modules, lessons } = makeCatalogParts();
    expect(course.id).toBe("course-alpha");
    expect(course.moduleIds).toEqual(["alpha-m1", "alpha-m2"]);
    expect(modules.map((m) => m.order)).toEqual([1, 2]);
    expect(lessons.map((l) => l.id)).toEqual([
      "alpha-m1-l1",
      "alpha-m1-l2",
      "alpha-m2-l1",
    ]);
  });

  it("derives course minutes from its lessons", () => {
    expect(makeCatalogParts().course.estimatedMinutes).toBe(35);
  });
});

function makeCatalogParts() {
  return buildCourse(
    courseSpec("alpha", [
      moduleSpec("M1", [lesson("A1", 10), lesson("A2", 5)]),
      moduleSpec("M2", [lesson("A3", 20)]),
    ]),
  );
}

describe("catalog selectors", () => {
  const index = createCatalogIndex(makeCatalog());
  const alpha = getCourseBySlug(index, "alpha")!;

  it("finds a course by slug and returns undefined for unknown slugs", () => {
    expect(alpha.id).toBe("course-alpha");
    expect(getCourseBySlug(index, "nope")).toBeUndefined();
  });

  it("returns modules in curriculum order", () => {
    expect(getCourseModules(index, alpha).map((m) => m.id)).toEqual([
      "alpha-m1",
      "alpha-m2",
    ]);
  });

  it("flattens lessons by module order, then lesson order", () => {
    expect(getCourseLessons(index, alpha).map((l) => l.title)).toEqual([
      "A1",
      "A2",
      "A3",
    ]);
    expect(getCourseLessonIds(index, alpha)).toEqual([
      "alpha-m1-l1",
      "alpha-m1-l2",
      "alpha-m2-l1",
    ]);
  });

  it("skips module IDs that do not exist instead of throwing", () => {
    const broken = { ...alpha, moduleIds: [...alpha.moduleIds, "ghost"] };
    expect(getCourseLessonIds(index, broken)).toHaveLength(3);
  });
});

describe("validateCatalog", () => {
  function expectProblem(catalog: Catalog, fragment: string) {
    const problems = validateCatalog(catalog);
    expect(problems.some((problem) => problem.includes(fragment))).toBe(true);
  }

  it("accepts a consistent catalog", () => {
    expect(validateCatalog(makeCatalog())).toEqual([]);
  });

  it("reports duplicate course IDs", () => {
    const catalog = makeCatalog();
    expectProblem(
      { ...catalog, courses: [catalog.courses[0], catalog.courses[0]] },
      "Duplicate course id",
    );
  });

  it("reports an unknown category", () => {
    const catalog = makeCatalog();
    expectProblem(
      { ...catalog, courses: [{ ...catalog.courses[0], categoryId: "ghost" }, catalog.courses[1]] },
      "unknown category",
    );
  });

  it("reports a course whose minutes do not match its lessons", () => {
    const catalog = makeCatalog();
    expectProblem(
      { ...catalog, courses: [{ ...catalog.courses[0], estimatedMinutes: 99 }, catalog.courses[1]] },
      "should equal lesson total",
    );
  });

  it("reports a lesson with the wrong order", () => {
    const catalog = makeCatalog();
    const lessons = catalog.lessons.map((l) =>
      l.id === "alpha-m1-l2" ? { ...l, order: 5 } : l,
    );
    expectProblem({ ...catalog, lessons }, "order 5 should be 2");
  });

  it("reports a lesson that no module lists", () => {
    const catalog = makeCatalog();
    const orphan = { ...catalog.lessons[0], id: "orphan-lesson" };
    expectProblem({ ...catalog, lessons: [...catalog.lessons, orphan] }, "not listed in");
  });

  it("reports a path whose minutes do not match its courses", () => {
    const catalog = makeCatalog();
    expectProblem(
      { ...catalog, paths: [{ ...catalog.paths[0], estimatedMinutes: 1 }] },
      "should equal course total",
    );
  });

  it("reports a course repeated inside one path", () => {
    const catalog = makeCatalog();
    const stage = { ...catalog.stages[0], courseIds: ["course-alpha", "course-alpha"] };
    expectProblem({ ...catalog, stages: [stage] }, "appears more than once");
  });

  it("reports a stage that points to an unknown course", () => {
    const catalog = makeCatalog();
    const stage = { ...catalog.stages[0], courseIds: ["course-ghost"] };
    expectProblem({ ...catalog, stages: [stage] }, "unknown course course-ghost");
  });
});
