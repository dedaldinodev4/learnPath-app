import type {
  Category,
  CategoryId,
  Course,
  CourseId,
  LearningPath,
  LearningPathStage,
  Lesson,
  LessonId,
  Module,
  ModuleId,
  PathId,
  StageId,
} from "./types";

/** The whole static catalog as plain arrays. Never persisted. */
export interface Catalog {
  categories: readonly Category[];
  courses: readonly Course[];
  modules: readonly Module[];
  lessons: readonly Lesson[];
  paths: readonly LearningPath[];
  stages: readonly LearningPathStage[];
}

/** Lookup maps over a Catalog. Built once; selectors read from it. */
export interface CatalogIndex {
  catalog: Catalog;
  categoryById: ReadonlyMap<CategoryId, Category>;
  courseById: ReadonlyMap<CourseId, Course>;
  courseBySlug: ReadonlyMap<string, Course>;
  moduleById: ReadonlyMap<ModuleId, Module>;
  lessonById: ReadonlyMap<LessonId, Lesson>;
  pathById: ReadonlyMap<PathId, LearningPath>;
  pathBySlug: ReadonlyMap<string, LearningPath>;
  stageById: ReadonlyMap<StageId, LearningPathStage>;
}

function indexBy<T>(
  items: readonly T[],
  getKey: (item: T) => string,
): Map<string, T> {
  return new Map(items.map((item) => [getKey(item), item]));
}

export function createCatalogIndex(catalog: Catalog): CatalogIndex {
  return {
    catalog,
    categoryById: indexBy(catalog.categories, (c) => c.id),
    courseById: indexBy(catalog.courses, (c) => c.id),
    courseBySlug: indexBy(catalog.courses, (c) => c.slug),
    moduleById: indexBy(catalog.modules, (m) => m.id),
    lessonById: indexBy(catalog.lessons, (l) => l.id),
    pathById: indexBy(catalog.paths, (p) => p.id),
    pathBySlug: indexBy(catalog.paths, (p) => p.slug),
    stageById: indexBy(catalog.stages, (s) => s.id),
  };
}

/** Resolves IDs in order, skipping any that do not exist (validateCatalog reports those). */
function resolveInOrder<T>(
  ids: readonly string[],
  lookup: ReadonlyMap<string, T>,
): T[] {
  const resolved: T[] = [];
  for (const id of ids) {
    const item = lookup.get(id);
    if (item !== undefined) resolved.push(item);
  }
  return resolved;
}

export function getCourseBySlug(
  index: CatalogIndex,
  slug: string,
): Course | undefined {
  return index.courseBySlug.get(slug);
}

/** A course's modules in curriculum order. */
export function getCourseModules(
  index: CatalogIndex,
  course: Course,
): Module[] {
  return resolveInOrder(course.moduleIds, index.moduleById);
}

/** Every lesson of a course in curriculum order (module order, then lesson order). */
export function getCourseLessons(
  index: CatalogIndex,
  course: Course,
): Lesson[] {
  return getCourseModules(index, course).flatMap((module) =>
    resolveInOrder(module.lessonIds, index.lessonById),
  );
}

export function getCourseLessonIds(
  index: CatalogIndex,
  course: Course,
): LessonId[] {
  return getCourseLessons(index, course).map((lesson) => lesson.id);
}

export function getPathBySlug(
  index: CatalogIndex,
  slug: string,
): LearningPath | undefined {
  return index.pathBySlug.get(slug);
}

/** A path's stages in order. */
export function getPathStages(
  index: CatalogIndex,
  path: LearningPath,
): LearningPathStage[] {
  return resolveInOrder(path.stageIds, index.stageById);
}

export function getStageCourses(
  index: CatalogIndex,
  stage: LearningPathStage,
): Course[] {
  return resolveInOrder(stage.courseIds, index.courseById);
}

/** Every course in a path, in the order a learner should take them. */
export function getPathCourses(
  index: CatalogIndex,
  path: LearningPath,
): Course[] {
  return getPathStages(index, path).flatMap((stage) =>
    getStageCourses(index, stage),
  );
}

/** Every lesson in a path, in order. Feed this to calculateProgress for path progress. */
export function getPathLessonIds(
  index: CatalogIndex,
  path: LearningPath,
): LessonId[] {
  return getPathCourses(index, path).flatMap((course) =>
    getCourseLessonIds(index, course),
  );
}
