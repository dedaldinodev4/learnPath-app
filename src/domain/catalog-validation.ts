import type { Catalog } from "./catalog";
import { DIFFICULTIES, LESSON_CONTENT_TYPES } from "./types";

function findDuplicates(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates];
}


export function validateCatalog(catalog: Catalog): string[] {
  const problems: string[] = [];
  const report = (message: string) => problems.push(message);

  const categoryIds = new Set(catalog.categories.map((c) => c.id));
  const courseById = new Map(catalog.courses.map((c) => [c.id, c]));
  const moduleById = new Map(catalog.modules.map((m) => [m.id, m]));
  const lessonById = new Map(catalog.lessons.map((l) => [l.id, l]));
  const stageById = new Map(catalog.stages.map((s) => [s.id, s]));

  // Unique IDs and slugs
  const uniqueChecks: [string, readonly string[]][] = [
    ["category id", catalog.categories.map((c) => c.id)],
    ["course id", catalog.courses.map((c) => c.id)],
    ["course slug", catalog.courses.map((c) => c.slug)],
    ["module id", catalog.modules.map((m) => m.id)],
    ["lesson id", catalog.lessons.map((l) => l.id)],
    ["path id", catalog.paths.map((p) => p.id)],
    ["path slug", catalog.paths.map((p) => p.slug)],
    ["stage id", catalog.stages.map((s) => s.id)],
  ];
  for (const [label, values] of uniqueChecks) {
    for (const duplicate of findDuplicates(values)) {
      report(`Duplicate ${label}: ${duplicate}`);
    }
  }

  // Courses
  for (const course of catalog.courses) {
    const where = `Course ${course.id}`;
    if (!categoryIds.has(course.categoryId)) {
      report(`${where}: unknown category ${course.categoryId}`);
    }
    if (!DIFFICULTIES.includes(course.difficulty)) {
      report(`${where}: invalid difficulty ${course.difficulty}`);
    }
    if (Number.isNaN(Date.parse(course.publishedAt))) {
      report(`${where}: publishedAt is not a valid date`);
    }
    if (course.learningOutcomes.length === 0) {
      report(`${where}: has no learning outcomes`);
    }
    if (course.moduleIds.length === 0) {
      report(`${where}: has no modules`);
    }

    let lessonMinutes = 0;
    course.moduleIds.forEach((moduleId, position) => {
      const courseModule = moduleById.get(moduleId);
      if (!courseModule) {
        report(`${where}: unknown module ${moduleId}`);
        return;
      }
      if (courseModule.courseId !== course.id) {
        report(`${where}: module ${moduleId} belongs to ${courseModule.courseId}`);
      }
      if (courseModule.order !== position + 1) {
        report(`Module ${moduleId}: order ${courseModule.order} should be ${position + 1}`);
      }
      for (const lessonId of courseModule.lessonIds) {
        lessonMinutes += lessonById.get(lessonId)?.estimatedMinutes ?? 0;
      }
    });
    if (course.estimatedMinutes !== lessonMinutes) {
      report(
        `${where}: estimatedMinutes ${course.estimatedMinutes} should equal lesson total ${lessonMinutes}`,
      );
    }
  }

  // Modules
  for (const courseModule of catalog.modules) {
    const where = `Module ${courseModule.id}`;
    const course = courseById.get(courseModule.courseId);
    if (!course) {
      report(`${where}: unknown course ${courseModule.courseId}`);
    } else if (!course.moduleIds.includes(courseModule.id)) {
      report(`${where}: not listed in ${course.id}.moduleIds`);
    }
    if (courseModule.lessonIds.length === 0) {
      report(`${where}: has no lessons`);
    }
    courseModule.lessonIds.forEach((lessonId, position) => {
      const lesson = lessonById.get(lessonId);
      if (!lesson) {
        report(`${where}: unknown lesson ${lessonId}`);
        return;
      }
      if (lesson.moduleId !== courseModule.id) {
        report(`${where}: lesson ${lessonId} points to module ${lesson.moduleId}`);
      }
      if (lesson.courseId !== courseModule.courseId) {
        report(`${where}: lesson ${lessonId} points to course ${lesson.courseId}`);
      }
      if (lesson.order !== position + 1) {
        report(`Lesson ${lessonId}: order ${lesson.order} should be ${position + 1}`);
      }
    });
  }

  // Lessons
  for (const lesson of catalog.lessons) {
    const where = `Lesson ${lesson.id}`;
    const courseModule = moduleById.get(lesson.moduleId);
    if (!courseModule) {
      report(`${where}: unknown module ${lesson.moduleId}`);
    } else if (!courseModule.lessonIds.includes(lesson.id)) {
      report(`${where}: not listed in ${courseModule.id}.lessonIds`);
    }
    if (!LESSON_CONTENT_TYPES.includes(lesson.contentType)) {
      report(`${where}: invalid content type ${lesson.contentType}`);
    }
    if (!Number.isInteger(lesson.estimatedMinutes) || lesson.estimatedMinutes <= 0) {
      report(`${where}: estimatedMinutes must be a positive integer`);
    }
    if (lesson.content.length === 0) {
      report(`${where}: has no content`);
    }
  }

  // Learning paths and stages
  for (const path of catalog.paths) {
    const where = `Path ${path.id}`;
    if (!DIFFICULTIES.includes(path.level)) {
      report(`${where}: invalid level ${path.level}`);
    }
    if (path.stageIds.length === 0) {
      report(`${where}: has no stages`);
    }

    const pathCourseIds: string[] = [];
    path.stageIds.forEach((stageId, position) => {
      const stage = stageById.get(stageId);
      if (!stage) {
        report(`${where}: unknown stage ${stageId}`);
        return;
      }
      if (stage.pathId !== path.id) {
        report(`${where}: stage ${stageId} belongs to ${stage.pathId}`);
      }
      if (stage.order !== position + 1) {
        report(`Stage ${stageId}: order ${stage.order} should be ${position + 1}`);
      }
      pathCourseIds.push(...stage.courseIds);
    });

    for (const duplicate of findDuplicates(pathCourseIds)) {
      report(`${where}: course ${duplicate} appears more than once`);
    }
    const pathMinutes = [...new Set(pathCourseIds)].reduce(
      (total, courseId) => total + (courseById.get(courseId)?.estimatedMinutes ?? 0),
      0,
    );
    if (path.estimatedMinutes !== pathMinutes) {
      report(
        `${where}: estimatedMinutes ${path.estimatedMinutes} should equal course total ${pathMinutes}`,
      );
    }
  }

  for (const stage of catalog.stages) {
    const where = `Stage ${stage.id}`;
    const path = catalog.paths.find((p) => p.id === stage.pathId);
    if (!path) {
      report(`${where}: unknown path ${stage.pathId}`);
    } else if (!path.stageIds.includes(stage.id)) {
      report(`${where}: not listed in ${path.id}.stageIds`);
    }
    if (stage.courseIds.length === 0) {
      report(`${where}: has no courses`);
    }
    for (const courseId of stage.courseIds) {
      if (!courseById.has(courseId)) {
        report(`${where}: unknown course ${courseId}`);
      }
    }
  }

  return problems;
}
