"use client";

import { useLearnerState } from "@/features/learner/utils/use-learner";

import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

import { calculateProgress, getCompletedLessonIds } from "@/domain/progress";
import type { LessonId } from "@/domain/types";
import { pluralize } from "@/lib/format";

interface LessonGroupProgressProps {
  lessonIds: readonly LessonId[];
  label: string;
}

/**
 * Client island for any group of lessons. The server renders the same skeleton the
 * first client render does (hydration-safe); real numbers appear right after.
 */
export function LessonGroupProgress({ lessonIds, label }: LessonGroupProgressProps) {
  const state = useLearnerState();

  if (state === null) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        <Skeleton className="h-2 w-full rounded-full" />
        <Skeleton className="h-4 w-40" />
      </div>
    );
  }

  const progress = calculateProgress(lessonIds, getCompletedLessonIds(state.lessonProgress));
  return (
    <div className="flex flex-col gap-1.5">
      <Progress label={label} value={progress.percent} showValue />
      <p className="text-sm text-foreground-secondary">
        {progress.completedLessons} of {pluralize(progress.totalLessons, "lesson")} complete
      </p>
    </div>
  );
}
