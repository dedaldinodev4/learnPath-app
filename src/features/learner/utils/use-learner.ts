"use client";

import { useSyncExternalStore } from "react";

import { catalogIndex } from "@/data/catalog";
import { createSeedLearnerState } from "@/data/seed/learner-seed";
import type { LearnerState } from "@/domain/learner";
import { enrollInCourse } from "@/domain/learner-actions";
import type { CourseId } from "@/domain/types";

import { createLazyStore } from "@/lib/lazy-store";


const learnerStore = createLazyStore<LearnerState>(() =>
  createSeedLearnerState(catalogIndex, new Date()),
);

const getServerSnapshot = (): LearnerState | null => null;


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
};
