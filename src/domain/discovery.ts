import type { CatalogIndex } from "./catalog";
import { DIFFICULTIES, type CategoryId, type Course, type Difficulty } from "./types";


export const DURATION_BUCKETS = ["under-2h", "2h-plus"] as const;
export type DurationBucket = (typeof DURATION_BUCKETS)[number];

export const SORT_OPTIONS = [
  "recommended",
  "newest",
  "shortest",
  "longest",
  "title",
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
export const DEFAULT_SORT: SortOption = "recommended";


export interface DiscoveryFilters {
  query: string;
  categoryIds: readonly CategoryId[];
  difficulties: readonly Difficulty[];
  durations: readonly DurationBucket[];
}

export const DEFAULT_DISCOVERY_FILTERS: DiscoveryFilters = {
  query: "",
  categoryIds: [],
  difficulties: [],
  durations: [],
};

export interface DiscoveryResult {
  courses: Course[];
  count: number;
  totalCount: number;
}

export interface FacetCounts {
  categories: Record<CategoryId, number>;
  difficulties: Record<Difficulty, number>;
  durations: Record<DurationBucket, number>;
}

const TWO_HOURS_MINUTES = 120;

export function getDurationBucket(estimatedMinutes: number): DurationBucket {
  return estimatedMinutes < TWO_HOURS_MINUTES ? "under-2h" : "2h-plus";
}

/** Lowercases, removes accents, and collapses whitespace so "Café" matches "cafe". */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function hasActiveFilters(filters: DiscoveryFilters): boolean {
  return countActiveFilters(filters) > 0;
}

/** Selected filter values plus one for a non-empty search. Useful for a "Filters (2)" label. */
export function countActiveFilters(filters: DiscoveryFilters): number {
  return (
    (normalizeText(filters.query) === "" ? 0 : 1) +
    filters.categoryIds.length +
    filters.difficulties.length +
    filters.durations.length
  );
}


//* Search *//

interface SearchFields {
  title: string;
  highlights: string;
  body: string;
}

const TITLE_WEIGHT = 4;
const HIGHLIGHT_WEIGHT = 2;
const BODY_WEIGHT = 1;

function getSearchFields(index: CatalogIndex, course: Course): SearchFields {
  const categoryName = index.categoryById.get(course.categoryId)?.name ?? "";
  return {
    title: normalizeText(course.title),
    highlights: normalizeText(
      [categoryName, course.instructor.name, course.shortDescription].join(" "),
    ),
    body: normalizeText(
      [course.description, ...course.learningOutcomes].join(" "),
    ),
  };
}

/**
 * Every token must appear somewhere or the course does not match (returns null).
 * Each token scores by the strongest field it appears in.
 */
function scoreCourse(fields: SearchFields, tokens: readonly string[]): number | null {
  let total = 0;
  for (const token of tokens) {
    if (fields.title.includes(token)) 
      total += TITLE_WEIGHT;
    else if (fields.highlights.includes(token)) 
      total += HIGHLIGHT_WEIGHT;
    else if (fields.body.includes(token)) 
      total += BODY_WEIGHT;
    else return null;
  }
  return total;
}

//* Filtering *//

type Facet = "category" | "difficulty" | "duration";

interface ScoredCourse {
  course: Course;
  score: number;
}

const isSelected = <T>(selected: readonly T[], value: T) =>
  selected.length === 0 || selected.includes(value);

/** Applies the search and every filter, optionally ignoring one facet (used for counts). */
function filterCourses(
  index: CatalogIndex,
  filters: DiscoveryFilters,
  ignore?: Facet,
): ScoredCourse[] {
  const normalizedQuery = normalizeText(filters.query);
  const tokens = normalizedQuery === "" ? [] : normalizedQuery.split(" ");
  const results: ScoredCourse[] = [];

  for (const course of index.catalog.courses) {
    if (ignore !== "category" && !isSelected(filters.categoryIds, course.categoryId)) 
      continue;
    if (ignore !== "difficulty" && !isSelected(filters.difficulties, course.difficulty)) 
      continue;
    if (
      ignore !== "duration" &&
      !isSelected(filters.durations, getDurationBucket(course.estimatedMinutes))
    ) {
      continue;
    }

    const score =
      tokens.length === 0 ? 0 : scoreCourse(getSearchFields(index, course), tokens);
    if (score === null) 
      continue;

    results.push({ course, score });
  }
  return results;
}


//* Sorting *//

const byTitle = (a: Course, b: Course) =>
  a.title.localeCompare(b.title, "en") || a.id.localeCompare(b.id);

const byNewest = (a: Course, b: Course) =>
  Date.parse(b.publishedAt) - Date.parse(a.publishedAt);

function compareScored(sort: SortOption, a: ScoredCourse, b: ScoredCourse): number {
  switch (sort) {
    case "recommended":
      return (
        b.score - a.score ||
        Number(b.course.featured) - Number(a.course.featured) ||
        byNewest(a.course, b.course) ||
        byTitle(a.course, b.course)
      );
    case "newest":
      return byNewest(a.course, b.course) || byTitle(a.course, b.course);
    case "shortest":
      return (
        a.course.estimatedMinutes - b.course.estimatedMinutes ||
        byTitle(a.course, b.course)
      );
    case "longest":
      return (
        b.course.estimatedMinutes - a.course.estimatedMinutes ||
        byTitle(a.course, b.course)
      );
    case "title":
      return byTitle(a.course, b.course);
  }
}

//* Public API *//

export function discoverCourses(
  index: CatalogIndex,
  filters: DiscoveryFilters = DEFAULT_DISCOVERY_FILTERS,
  sort: SortOption = DEFAULT_SORT,
): DiscoveryResult {
  const sorted = filterCourses(index, filters).sort((a, b) =>
    compareScored(sort, a, b),
  );
  return {
    courses: sorted.map((entry) => entry.course),
    count: sorted.length,
    totalCount: index.catalog.courses.length,
  };
}


export function getFacetCounts(
  index: CatalogIndex,
  filters: DiscoveryFilters,
): FacetCounts {
  const counts: FacetCounts = {
    categories: Object.fromEntries(index.catalog.categories.map((c) => [c.id, 0])),
    difficulties: Object.fromEntries(DIFFICULTIES.map((d) => [d, 0])) as Record<Difficulty, number>,
    durations: Object.fromEntries(DURATION_BUCKETS.map((d) => [d, 0])) as Record<DurationBucket, number>,
  };

  for (const { course } of filterCourses(index, filters, "category")) {
    counts.categories[course.categoryId] = (counts.categories[course.categoryId] ?? 0) + 1;
  }
  for (const { course } of filterCourses(index, filters, "difficulty")) {
    counts.difficulties[course.difficulty] += 1;
  }
  for (const { course } of filterCourses(index, filters, "duration")) {
    counts.durations[getDurationBucket(course.estimatedMinutes)] += 1;
  }
  return counts;
}
