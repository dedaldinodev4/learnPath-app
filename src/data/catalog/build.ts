import type {
  Course,
  LearningPath,
  LearningPathStage,
  Lesson,
  LessonContentBlock,
  LessonContentType,
  Module,
} from "@/domain/types";

/** Course IDs are derived from slugs so paths can reference courses by slug. */
export function courseIdFromSlug(slug: string): string {
  return `course-${slug}`;
}

/** Authoring shapes: IDs, order, and totals are derived by buildCourse, not typed by hand. */
export interface LessonSpec {
  title: string;
  summary: string;
  contentType: LessonContentType;
  estimatedMinutes: number;
  content: readonly LessonContentBlock[];
}

export interface ModuleSpec {
  title: string;
  description: string;
  lessons: readonly LessonSpec[];
}

export interface CourseSpec
  extends Omit<Course, "id" | "moduleIds" | "estimatedMinutes"> {
  modules: readonly ModuleSpec[];
}

export interface BuiltCourse {
  course: Course;
  modules: Module[];
  lessons: Lesson[];
}

/**
 * Turns an authoring spec into linked entities with deterministic IDs:
 * course-<slug>, <slug>-m<n>, <slug>-m<n>-l<n> (n = 1-based position).
 */
export function buildCourse(spec: CourseSpec): BuiltCourse {
  const { modules: moduleSpecs, ...courseFields } = spec;
  const courseId = courseIdFromSlug(spec.slug);
  const modules: Module[] = [];
  const lessons: Lesson[] = [];

  moduleSpecs.forEach((moduleSpec, moduleIndex) => {
    const moduleId = `${spec.slug}-m${moduleIndex + 1}`;
    const lessonIds: string[] = [];

    moduleSpec.lessons.forEach((lessonSpec, lessonIndex) => {
      const lessonId = `${moduleId}-l${lessonIndex + 1}`;
      lessonIds.push(lessonId);
      lessons.push({
        id: lessonId,
        courseId,
        moduleId,
        order: lessonIndex + 1,
        ...lessonSpec,
      });
    });

    modules.push({
      id: moduleId,
      courseId,
      title: moduleSpec.title,
      description: moduleSpec.description,
      order: moduleIndex + 1,
      lessonIds,
    });
  });

  const course: Course = {
    ...courseFields,
    id: courseId,
    moduleIds: modules.map((module) => module.id),
    estimatedMinutes: lessons.reduce(
      (total, lesson) => total + lesson.estimatedMinutes,
      0,
    ),
  };

  return { course, modules, lessons };
}

export interface StageSpec {
  title: string;
  description: string;
  /** Course slugs in the order they should be taken. */
  courseSlugs: readonly string[];
}

export interface PathSpec
  extends Pick<LearningPath, "slug" | "title" | "description" | "level"> {
  stages: readonly StageSpec[];
}

export interface BuiltPath {
  path: LearningPath;
  stages: LearningPathStage[];
}

/**
 * Turns a path spec into linked entities with deterministic IDs:
 * path-<slug> and path-<slug>-stage-<n>. Path minutes are derived from its courses;
 * an unknown course slug counts as 0 minutes and is reported by validateCatalog.
 */
export function buildPath(
  spec: PathSpec,
  courses: readonly Course[],
): BuiltPath {
  const pathId = `path-${spec.slug}`;
  const minutesByCourseId = new Map(
    courses.map((course) => [course.id, course.estimatedMinutes]),
  );

  const stages: LearningPathStage[] = spec.stages.map((stageSpec, index) => ({
    id: `${pathId}-stage-${index + 1}`,
    pathId,
    title: stageSpec.title,
    description: stageSpec.description,
    courseIds: stageSpec.courseSlugs.map(courseIdFromSlug),
    order: index + 1,
  }));

  const uniqueCourseIds = new Set(stages.flatMap((stage) => stage.courseIds));
  let estimatedMinutes = 0;
  for (const courseId of uniqueCourseIds) {
    estimatedMinutes += minutesByCourseId.get(courseId) ?? 0;
  }

  const path: LearningPath = {
    id: pathId,
    slug: spec.slug,
    title: spec.title,
    description: spec.description,
    level: spec.level,
    estimatedMinutes,
    stageIds: stages.map((stage) => stage.id),
  };

  return { path, stages };
}
