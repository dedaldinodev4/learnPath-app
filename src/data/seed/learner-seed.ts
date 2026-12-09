import type { CatalogIndex } from "@/domain/catalog";
import type { LearnerState } from "@/domain/learner";
import type {
  ISODateString,
  LearningActivity,
  LessonNote,
  LessonProgress,
} from "@/domain/types";
import { courseIdFromSlug } from "../catalog/build";

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/**
 * Demo learner, defined relative to `now` so "this week" always has activity.
 * Entries are [daysAgo, hoursAgo]; a smaller number means more recent.
 *
 * Resulting story:
 * - Web Foundations: 5 of 8 done, next lesson opened but not finished (continue learning)
 * - Data Literacy Basics: finished (completed view)
 * - Productive Learning Habits: 2 of 8 done (recent activity this week)
 * - Visual Design Basics: just enrolled, not started
 */
type When = readonly [daysAgo: number, hoursAgo: number];

const ENROLLMENTS: readonly (readonly [slug: string, when: When])[] = [
  ["web-foundations", [21, 0]],
  ["data-literacy", [14, 0]],
  ["productive-learning-habits", [10, 0]],
  ["visual-design-basics", [2, 0]],
];

const COMPLETIONS: readonly (readonly [lessonId: string, when: When])[] = [
  ["web-foundations-m1-l1", [20, 3]],
  ["web-foundations-m1-l2", [20, 1]],
  ["web-foundations-m2-l1", [18, 0]],
  ["web-foundations-m2-l2", [17, 0]],
  ["web-foundations-m2-l3", [15, 0]],
  ["data-literacy-m1-l1", [13, 0]],
  ["data-literacy-m1-l2", [12, 0]],
  ["data-literacy-m2-l1", [11, 0]],
  ["data-literacy-m2-l2", [9, 0]],
  ["data-literacy-m2-l3", [8, 0]],
  ["data-literacy-m3-l1", [6, 0]],
  ["data-literacy-m3-l2", [5, 0]],
  ["data-literacy-m3-l3", [4, 0]],
  ["productive-learning-habits-m1-l1", [3, 0]],
  ["productive-learning-habits-m1-l2", [2, 0]],
];

/** Opened but not completed. The most recent visit drives "continue learning". */
const VISITED_ONLY: readonly (readonly [lessonId: string, when: When])[] = [
  ["web-foundations-m3-l1", [0, 3]],
];

const NOTES: readonly (readonly [lessonId: string, when: When, content: string])[] = [
  [
    "web-foundations-m1-l1",
    [20, 2],
    "A URL answers three questions: how (protocol), where (domain), and what (path).",
  ],
  [
    "web-foundations-m2-l1",
    [18, 0],
    "Use a button for actions and a link for navigation instead of styling a div.",
  ],
  [
    "data-literacy-m2-l1",
    [11, 0],
    "The median ignores extreme values and the mean does not. Check both before trusting an average.",
  ],
];

function timestamp(now: Date, [daysAgo, hoursAgo]: When): ISODateString {
  return new Date(now.getTime() - daysAgo * DAY_MS - hoursAgo * HOUR_MS).toISOString();
}

/**
 * Builds the seeded demo learner. Pure: the same `now` always gives the same state.
 * Throws if the seed references a lesson that is not in the catalog (an authoring bug).
 */
export function createSeedLearnerState(
  index: CatalogIndex,
  now: Date,
): LearnerState {
  const requireLesson = (lessonId: string) => {
    const lesson = index.lessonById.get(lessonId);
    if (!lesson) throw new Error(`Seed references unknown lesson: ${lessonId}`);
    return lesson;
  };

  const enrollments = ENROLLMENTS.map(([slug, when]) => ({
    courseId: courseIdFromSlug(slug),
    enrolledAt: timestamp(now, when),
  }));

  const lessonProgress: LessonProgress[] = [
    ...COMPLETIONS.map(([lessonId, when]) => {
      requireLesson(lessonId);
      const at = timestamp(now, when);
      return { lessonId, completedAt: at, lastVisitedAt: at };
    }),
    ...VISITED_ONLY.map(([lessonId, when]) => {
      requireLesson(lessonId);
      return { lessonId, completedAt: null, lastVisitedAt: timestamp(now, when) };
    }),
  ];

  const notes: LessonNote[] = NOTES.map(([lessonId, when, content], i) => {
    const at = timestamp(now, when);
    return {
      id: `note-seed-${i + 1}`,
      courseId: requireLesson(lessonId).courseId,
      lessonId,
      content,
      createdAt: at,
      updatedAt: at,
    };
  });

  const unsortedActivity: Omit<LearningActivity, "id">[] = [
    ...enrollments.map((enrollment) => ({
      type: "enrolled" as const,
      courseId: enrollment.courseId,
      occurredAt: enrollment.enrolledAt,
    })),
    ...COMPLETIONS.map(([lessonId, when]) => {
      const lesson = requireLesson(lessonId);
      return {
        type: "lesson_completed" as const,
        courseId: lesson.courseId,
        lessonId,
        occurredAt: timestamp(now, when),
        durationMinutes: lesson.estimatedMinutes,
      };
    }),
    ...notes.map((note) => ({
      type: "note_added" as const,
      courseId: note.courseId,
      lessonId: note.lessonId,
      occurredAt: note.createdAt,
    })),
  ];

  // ISO strings in the same format sort chronologically; Array.sort is stable.
  const activity: LearningActivity[] = [...unsortedActivity]
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
    .map((entry, i) => ({
      id: `activity-seed-${String(i + 1).padStart(2, "0")}`,
      ...entry,
    }));

  return {
    preferences: { displayName: "Alex", weeklyGoalMinutes: 150 },
    enrollments,
    lessonProgress,
    notes,
    activity,
  };
}
