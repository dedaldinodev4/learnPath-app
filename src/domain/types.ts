
/** ISO 8601 timestamp, e.g. "2026-03-14T09:30:00.000Z". */
export type ISODateString = string;

/** Stable string IDs. Aliases document intent; they are not branded types. */
export type CategoryId = string;
export type CourseId = string;
export type ModuleId = string;
export type LessonId = string;
export type PathId = string;
export type StageId = string;
export type NoteId = string;
export type ActivityId = string;

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const LESSON_CONTENT_TYPES = ["reading", "exercise", "project"] as const;
export type LessonContentType = (typeof LESSON_CONTENT_TYPES)[number];

export const ACTIVITY_TYPES = [
  "enrolled",
  "lesson_completed",
  "note_added",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];


//* Static catalog *// 

export interface Category {
  id: CategoryId;
  name: string;
}

//* Instructor *//
export interface Instructor {
  name: string;
  title: string;
  bio: string;
}

export interface Course {
  id: CourseId;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  categoryId: CategoryId;
  difficulty: Difficulty;
  estimatedMinutes: number;
  coverImage: string | null;
  instructor: Instructor;
  learningOutcomes: readonly string[];
  prerequisites: readonly string[];
  moduleIds: readonly ModuleId[];
  publishedAt: ISODateString;
  featured: boolean;
}

export interface Module {
  id: ModuleId;
  courseId: CourseId;
  title: string;
  description: string;
  order: number;
  lessonIds: readonly LessonId[];
}

export type LessonContentBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: readonly string[] }
  | { type: "callout"; text: string };

export interface Lesson {
  id: LessonId;
  courseId: CourseId;
  moduleId: ModuleId;
  title: string;
  summary: string;
  contentType: LessonContentType;
  estimatedMinutes: number;
  order: number;
  content: readonly LessonContentBlock[];
}

export interface LearningPath {
  id: PathId;
  slug: string;
  title: string;
  description: string;
  level: Difficulty;
  estimatedMinutes: number;
  stageIds: readonly StageId[];
}

export interface LearningPathStage {
  id: StageId;
  pathId: PathId;
  title: string;
  description: string;
  courseIds: readonly CourseId[];
  order: number;
}


export interface Enrollment {
  courseId: CourseId;
  enrolledAt: ISODateString;
}

export interface LessonProgress {
  lessonId: LessonId;
  completedAt: ISODateString | null;
  lastVisitedAt: ISODateString;
}

export interface LessonNote {
  id: NoteId;
  courseId: CourseId;
  lessonId: LessonId;
  content: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface LearnerPreferences {
  displayName: string;
  weeklyGoalMinutes: number;
}

export interface LearningActivity {
  id: ActivityId;
  type: ActivityType;
  courseId: CourseId;
  lessonId?: LessonId;
  occurredAt: ISODateString;
  durationMinutes?: number;
}
