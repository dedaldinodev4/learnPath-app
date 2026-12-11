import { describe, expect, it } from "vitest";

import { buildCourse, type CourseSpec } from "@/data/catalog/build";
import { catalogIndex } from "@/data/catalog";
import { createCatalogIndex } from "./catalog";

import {
  DEFAULT_DISCOVERY_FILTERS,
  DURATION_BUCKETS,
  countActiveFilters,
  discoverCourses,
  getDurationBucket,
  getFacetCounts,
  hasActiveFilters,
  normalizeText,
  type DiscoveryFilters,
  type SortOption,
} from "./discovery";
import type { Difficulty } from "./types";

interface FixtureCourse {
  slug: string;
  title: string;
  categoryId: string;
  difficulty: Difficulty;
  minutes: number;
  featured: boolean;
  publishedAt: string;
  description?: string;
  instructor?: string;
}

function makeCourse(c: FixtureCourse) {
  const spec: CourseSpec = {
    slug: c.slug,
    title: c.title,
    description: c.description ?? "A course.",
    shortDescription: "Short.",
    categoryId: c.categoryId,
    difficulty: c.difficulty,
    coverImage: null,
    instructor: { name: c.instructor ?? "Sam Doe", title: "Instructor", bio: "Bio" },
    learningOutcomes: ["Outcome"],
    prerequisites: [],
    publishedAt: c.publishedAt,
    featured: c.featured,
    modules: [
      {
        title: "Module",
        description: "Module description",
        lessons: [
          {
            title: "Lesson",
            summary: "Summary",
            contentType: "reading",
            estimatedMinutes: c.minutes,
            content: [{ type: "paragraph", text: "Text" }],
          },
        ],
      },
    ],
  };
  return buildCourse(spec);
}

const built = [
  makeCourse({ slug: "alpha-basics", title: "Alpha Basics", categoryId: "dev", difficulty: "beginner", minutes: 60, featured: true, publishedAt: "2026-01-01T00:00:00.000Z" }),
  makeCourse({ slug: "beta-advanced", title: "Beta Advanced", categoryId: "dev", difficulty: "advanced", minutes: 180, featured: true, publishedAt: "2026-03-01T00:00:00.000Z" }),
  makeCourse({ slug: "gamma-design", title: "Gamma Design", categoryId: "design", difficulty: "beginner", minutes: 120, featured: false, publishedAt: "2026-02-01T00:00:00.000Z", description: "Plan a café menu layout." }),
  makeCourse({ slug: "delta-data", title: "Delta Data", categoryId: "dev", difficulty: "intermediate", minutes: 90, featured: true, publishedAt: "2026-02-15T00:00:00.000Z", instructor: "Mara Quill" }),
  makeCourse({ slug: "epsilon-tools", title: "Epsilon Tools", categoryId: "dev", difficulty: "beginner", minutes: 45, featured: true, publishedAt: "2026-04-01T00:00:00.000Z", description: "Includes design tips for beginners." }),
];

const index = createCatalogIndex({
  categories: [
    { id: "dev", name: "Development" },
    { id: "design", name: "Design" },
  ],
  courses: built.map((b) => b.course),
  modules: built.flatMap((b) => b.modules),
  lessons: built.flatMap((b) => b.lessons),
  paths: [],
  stages: [],
});

const filters = (partial: Partial<DiscoveryFilters>): DiscoveryFilters => ({
  ...DEFAULT_DISCOVERY_FILTERS,
  ...partial,
});

const slugs = (f: DiscoveryFilters = DEFAULT_DISCOVERY_FILTERS, sort?: SortOption) =>
  discoverCourses(index, f, sort).courses.map((c) => c.slug);

describe("discoverCourses: defaults and result counts", () => {
  it("returns every course with featured first, then newest", () => {
    expect(slugs()).toEqual([
      "epsilon-tools",
      "beta-advanced",
      "delta-data",
      "alpha-basics",
      "gamma-design",
    ]);
  });

  it("reports count and totalCount", () => {
    const result = discoverCourses(index, filters({ categoryIds: ["design"] }));
    expect(result.count).toBe(1);
    expect(result.totalCount).toBe(5);
  });

  it("returns an empty list, not an error, when nothing matches", () => {
    const result = discoverCourses(index, filters({ query: "zzzz" }));
    expect(result).toMatchObject({ courses: [], count: 0, totalCount: 5 });
  });
});

describe("discoverCourses: search", () => {
  it("is case-insensitive", () => {
    expect(slugs(filters({ query: "ALPHA" }))).toEqual(["alpha-basics"]);
  });

  it("ignores accents in both the query and the course text", () => {
    expect(slugs(filters({ query: "cafe" }))).toEqual(["gamma-design"]);
    expect(slugs(filters({ query: "café" }))).toEqual(["gamma-design"]);
  });

  it("requires every word to match", () => {
    expect(slugs(filters({ query: "beta advanced" }))).toEqual(["beta-advanced"]);
    expect(slugs(filters({ query: "alpha advanced" }))).toEqual([]);
  });

  it("matches instructor names", () => {
    expect(slugs(filters({ query: "mara" }))).toEqual(["delta-data"]);
  });

  it("treats a whitespace-only query as no search", () => {
    expect(slugs(filters({ query: "   " }))).toHaveLength(5);
  });

  it("ranks a title match above a description match, even over a newer featured course", () => {
    // Without relevance ranking, featured + newest Epsilon would come first.
    expect(slugs(filters({ query: "design" }))).toEqual(["gamma-design", "epsilon-tools"]);
    expect(slugs()[0]).toBe("epsilon-tools");
  });
});

describe("discoverCourses: filters", () => {
  it("combines values within one filter with OR", () => {
    expect(slugs(filters({ categoryIds: ["design"] }))).toEqual(["gamma-design"]);
    expect(slugs(filters({ categoryIds: ["design", "dev"] }))).toHaveLength(5);
    expect(slugs(filters({ difficulties: ["advanced", "intermediate"] }))).toEqual([
      "beta-advanced",
      "delta-data",
    ]);
  });

  it("combines different filters with AND", () => {
    expect(slugs(filters({ categoryIds: ["dev"], difficulties: ["beginner"] }))).toEqual([
      "epsilon-tools",
      "alpha-basics",
    ]);
  });

  it("filters by duration bucket", () => {
    expect(slugs(filters({ durations: ["under-2h"] }))).toEqual([
      "epsilon-tools",
      "delta-data",
      "alpha-basics",
    ]);
    expect(slugs(filters({ durations: ["2h-plus"] }))).toEqual(["beta-advanced", "gamma-design"]);
  });

  it("combines search with filters", () => {
    expect(slugs(filters({ query: "design", difficulties: ["beginner"] }))).toEqual([
      "gamma-design",
      "epsilon-tools",
    ]);
    expect(slugs(filters({ query: "design", durations: ["2h-plus"] }))).toEqual(["gamma-design"]);
  });

  it("puts the two-hour boundary in the longer bucket", () => {
    expect(getDurationBucket(119)).toBe("under-2h");
    expect(getDurationBucket(120)).toBe("2h-plus");
  });
});

describe("discoverCourses: sorting", () => {
  it("sorts newest first", () => {
    expect(slugs(DEFAULT_DISCOVERY_FILTERS, "newest")).toEqual([
      "epsilon-tools",
      "beta-advanced",
      "delta-data",
      "gamma-design",
      "alpha-basics",
    ]);
  });

  it("sorts by length", () => {
    expect(slugs(DEFAULT_DISCOVERY_FILTERS, "shortest")).toEqual([
      "epsilon-tools",
      "alpha-basics",
      "delta-data",
      "gamma-design",
      "beta-advanced",
    ]);
    expect(slugs(DEFAULT_DISCOVERY_FILTERS, "longest")).toEqual([
      "beta-advanced",
      "gamma-design",
      "delta-data",
      "alpha-basics",
      "epsilon-tools",
    ]);
  });

  it("sorts by title", () => {
    expect(slugs(DEFAULT_DISCOVERY_FILTERS, "title")).toEqual([
      "alpha-basics",
      "beta-advanced",
      "delta-data",
      "epsilon-tools",
      "gamma-design",
    ]);
  });

  it("is deterministic and does not mutate its inputs", () => {
    const input = filters({ categoryIds: ["dev"] });
    const first = discoverCourses(index, input, "title");
    const second = discoverCourses(index, input, "title");
    expect(first).toEqual(second);
    expect(input.categoryIds).toEqual(["dev"]);
    expect(DEFAULT_DISCOVERY_FILTERS).toEqual({ query: "", categoryIds: [], difficulties: [], durations: [] });
  });
});

describe("filter state helpers", () => {
  it("detects active filters and counts selected values", () => {
    expect(hasActiveFilters(DEFAULT_DISCOVERY_FILTERS)).toBe(false);
    expect(hasActiveFilters(filters({ query: "  " }))).toBe(false);
    const active = filters({ query: "web", categoryIds: ["dev", "design"], durations: ["2h-plus"] });
    expect(hasActiveFilters(active)).toBe(true);
    expect(countActiveFilters(active)).toBe(4);
  });

  it("normalizes text", () => {
    expect(normalizeText("  Café   DESIGN ")).toBe("cafe design");
  });
});

describe("getFacetCounts", () => {
  it("counts every option with no filters", () => {
    const counts = getFacetCounts(index, DEFAULT_DISCOVERY_FILTERS);
    expect(counts.categories).toEqual({ dev: 4, design: 1 });
    expect(counts.difficulties).toEqual({ beginner: 3, intermediate: 1, advanced: 1 });
    expect(counts.durations).toEqual({ "under-2h": 3, "2h-plus": 2 });
  });

  it("ignores a facet's own selection but respects all other filters", () => {
    const counts = getFacetCounts(index, filters({ categoryIds: ["design"] }));
    expect(counts.categories).toEqual({ dev: 4, design: 1 });
    expect(counts.difficulties).toEqual({ beginner: 1, intermediate: 0, advanced: 0 });
    expect(counts.durations).toEqual({ "under-2h": 0, "2h-plus": 1 });
  });

  it("respects the search query", () => {
    expect(getFacetCounts(index, filters({ query: "design" })).categories).toEqual({ dev: 1, design: 1 });
  });
});

describe("real catalog", () => {
  const total = catalogIndex.catalog.courses.length;

  it("returns every course by default", () => {
    const result = discoverCourses(catalogIndex);
    expect(result.count).toBe(total);
    expect(result.totalCount).toBe(total);
  });

  it("finds courses by title and ranks them first", () => {
    expect(discoverCourses(catalogIndex, filters({ query: "typescript" })).courses[0]?.slug).toBe("typescript-essentials");
    expect(discoverCourses(catalogIndex, filters({ query: "design" })).courses[0]?.slug).toBe("visual-design-basics");
  });

  it("has facet counts that sum to the number of matching courses", () => {
    for (const query of ["", "data", "web"]) {
      const f = filters({ query });
      const expected = discoverCourses(catalogIndex, f).count;
      const counts = getFacetCounts(catalogIndex, f);
      const sum = (record: Record<string, number>) => Object.values(record).reduce((a, b) => a + b, 0);
      expect(sum(counts.categories)).toBe(expected);
      expect(sum(counts.difficulties)).toBe(expected);
      expect(sum(counts.durations)).toBe(expected);
    }
  });

  it("agrees with the facet counts when one option is selected", () => {
    const counts = getFacetCounts(catalogIndex, DEFAULT_DISCOVERY_FILTERS);
    for (const category of catalogIndex.catalog.categories) {
      expect(discoverCourses(catalogIndex, filters({ categoryIds: [category.id] })).count).toBe(counts.categories[category.id]);
    }
    for (const bucket of DURATION_BUCKETS) {
      expect(discoverCourses(catalogIndex, filters({ durations: [bucket] })).count).toBe(counts.durations[bucket]);
    } 
  });
});
