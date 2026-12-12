"use client";

import { useSyncExternalStore } from "react";
import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import type { LearnerState } from "@/domain/learner";
import { enrollInCourse } from "@/domain/learner-actions";
import { completeLesson, uncompleteLesson, visitLesson } from "@/features/player/domain/lesson-actions";
import type { CourseId, LessonId } from "@/domain/types";
import { createLazyStore } from "@/lib/lazy-store";

/**
 * The learner's state for this browser tab. Starts as the seeded demo learner and lives
 * in memory only: a full reload resets it. Phase 5 replaces the initializer with
 * versioned localStorage loading, without changing anything that uses this hook.
 *
 * The initializer reads the clock, so it must never run on the server; the lazy store
 * guarantees that, and useLearnerState returns null there.
 */
const learnerStore = createLazyStore<LearnerState>(() =>
  createSeedLearnerState(catalogIndex, new Date()),
);

const getServerSnapshot = (): LearnerState | null => null;

/**
 * null means "not available yet" (server render and the first hydration render), so
 * components must render the same placeholder there. Real state appears right after.
 */
export function useLearnerState(): LearnerState | null {
  return useSyncExternalStore<LearnerState | null>(
    learnerStore.subscribe,
    learnerStore.getSnapshot,
    getServerSnapshot,
  );
}

export const learnerActions = {
  enroll(courseId: CourseId) {
    learnerStore.update((state) => enrollInCourse(state, catalogIndex, courseId, new Date()));
  },
  /** Records that a lesson was opened (no-op unless enrolled). */
  visitLesson(lessonId: LessonId) {
    learnerStore.update((state) => visitLesson(state, catalogIndex, lessonId, new Date()));
  },
  completeLesson(lessonId: LessonId) {
    learnerStore.update((state) => completeLesson(state, catalogIndex, lessonId, new Date()));
  },
  uncompleteLesson(lessonId: LessonId) {
    learnerStore.update((state) => uncompleteLesson(state, lessonId));
  },
};
