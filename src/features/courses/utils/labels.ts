import type { LessonContentType } from "@/domain/types";

export const LESSON_TYPE_LABELS = {
  reading: "Reading",
  exercise: "Exercise",
  project: "Project",
} satisfies Record<LessonContentType, string>;
