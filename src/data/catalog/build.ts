import type {
  Course,
  Lesson,
  LessonContentBlock,
  LessonContentType,
  Module,
} from "@/domain/types";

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
  const courseId = `course-${spec.slug}`;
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
