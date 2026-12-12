"use client";

import { useLearnerState } from "@/features/learner/utils/use-learner";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

import { catalogIndex } from "@/data/catalog";
import { getEnrolledCourseSummaries, type CourseStatus } from "@/domain/learner-selectors";
import type { CourseId } from "@/domain/types";


const BADGES: Record<CourseStatus | "not-enrolled", { label: string; variant: BadgeVariant }> = {
  "not-enrolled": { label: "Not enrolled", variant: "neutral" },
  "not-started": { label: "Not started", variant: "neutral" },
  "in-progress": { label: "In progress", variant: "accent" },
  completed: { label: "Completed", variant: "success" },
};

/** Where the learner stands in one course. Client island; skeleton until state is read. */
export function CourseEnrollmentStatus({ courseId, title }: { courseId: CourseId; title: string }) {
  const state = useLearnerState();

  if (state === null) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
    );
  }

  const summary = getEnrolledCourseSummaries(catalogIndex, state).find(
    (item) => item.course.id === courseId,
  );
  const badge = BADGES[summary?.status ?? "not-enrolled"];

  return (
    <div className="flex flex-col gap-2">
      <Badge variant={badge.variant} className="self-start whitespace-nowrap">
        {badge.label}
      </Badge>
      {summary && (
        <div className="flex flex-col gap-1">
          <Progress label={`${title} progress`} value={summary.progress.percent} showValue />
          <p className="text-sm text-foreground-secondary">
            {summary.progress.completedLessons} of {summary.progress.totalLessons} lessons complete
          </p>
        </div>
      )}
    </div>
  );
}
