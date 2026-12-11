"use client";

import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

import { learnerActions, useLearnerState } from "@/features/learner/utils/use-learner";

import { isEnrolled } from "@/domain/learner-actions";
import { calculateProgress, getCompletedLessonIds } from "@/domain/progress";
import type { CourseId, LessonId } from "@/domain/types";
import { pluralize } from "@/lib/format";

interface EnrollmentPanelProps {
  courseId: CourseId;
  courseTitle: string;
  lessonIds: readonly LessonId[];
}

export function EnrollmentPanel({ courseId, courseTitle, lessonIds }: EnrollmentPanelProps) {
  const state = useLearnerState();
  const [justEnrolled, setJustEnrolled] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The Enroll button disappears when enrolling, so move focus to the new heading
  // instead of dropping it on <body>. Only after the learner's own action.
  useEffect(() => {
    if (justEnrolled) headingRef.current?.focus();
  }, [justEnrolled]);

  if (state === null) {
    // Same markup on the server and the first client render (hydration-safe).
    return (
      <Card aria-busy="true" className="flex flex-col gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full" />
      </Card>
    );
  }

  if (!isEnrolled(state, courseId)) {
    return (
      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Start learning</h2>
        <p className="text-sm text-foreground-secondary">
          Enroll to track your progress and see this course on your dashboard.
        </p>
        <Button
          onClick={() => {
            learnerActions.enroll(courseId);
            setJustEnrolled(true);
          }}
        >
          Enroll in this course
        </Button>
      </Card>
    );
  }

  const progress = calculateProgress(lessonIds, getCompletedLessonIds(state.lessonProgress));

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-base font-semibold focus:outline-none"
        >
          {progress.isComplete ? "Course completed" : "You are enrolled"}
        </h2>
        <Badge variant={progress.isComplete ? "success" : "accent"}>
          {progress.isComplete ? "Completed" : "Enrolled"}
        </Badge>
      </div>
      <Progress label={`${courseTitle} progress`} value={progress.percent} showValue />
      <p className="text-sm text-foreground-secondary">
        {progress.completedLessons} of {pluralize(progress.totalLessons, "lesson")} complete
      </p>
    </Card>
  );
}
