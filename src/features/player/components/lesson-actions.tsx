"use client";

import { useEffect, useRef, useState } from "react";
import { learnerActions, useLearnerState } from "@/features/learner/utils/use-learner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { isEnrolled } from "@/domain/learner-actions";
import type { CourseId, LessonId } from "@/domain/types";

interface LessonActionsProps {
  courseId: CourseId;
  lessonId: LessonId;
}

/**
 * Progress controls for one lesson, and the place the visit is recorded. Without an
 * enrollment it offers a real Enroll button instead of disabled controls.
 */
export function LessonActions({ courseId, lessonId }: LessonActionsProps) {
  const state = useLearnerState();
  const [announcement, setAnnouncement] = useState("");
  const [justEnrolled, setJustEnrolled] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const enrolled = state !== null && isEnrolled(state, courseId);
  const completed =
    state?.lessonProgress.some((item) => item.lessonId === lessonId && item.completedAt !== null) ?? false;

  // Opening a lesson is a "last visited" event. It re-runs if the learner enrolls here.
  useEffect(() => {
    if (enrolled) learnerActions.visitLesson(lessonId);
  }, [enrolled, lessonId]);

  // The Enroll button is replaced when enrolling, so move focus to the heading rather
  // than dropping it on <body>. Only after the learner's own action.
  useEffect(() => {
    if (justEnrolled) headingRef.current?.focus();
  }, [justEnrolled]);

  if (state === null) {
    // Same markup on the server and the first client render (hydration-safe).
    return (
      <Card aria-busy="true" className="flex flex-col gap-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-11 w-44" />
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3">
      <h2 ref={headingRef} tabIndex={-1} className="text-base font-semibold focus:outline-none">
        Your progress
      </h2>

      {!enrolled ? (
        <>
          <p className="text-sm text-foreground-secondary">
            You can read this lesson now. Enroll in the course to mark lessons complete and track your progress.
          </p>
          <Button
            className="self-start"
            onClick={() => {
              learnerActions.enroll(courseId);
              setJustEnrolled(true);
            }}
          >
            Enroll in this course
          </Button>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {/* One button for both states, always the first child, so it keeps keyboard focus
              when it toggles (a different element would be remounted and lose focus). */}
          <Button
            variant={completed ? "secondary" : "primary"}
            onClick={() => {
              if (completed) {
                learnerActions.uncompleteLesson(lessonId);
                setAnnouncement("Lesson marked as incomplete.");
              } else {
                learnerActions.completeLesson(lessonId);
                setAnnouncement("Lesson marked as complete.");
              }
            }}
          >
            {completed ? "Mark as incomplete" : "Mark as complete"}
          </Button>
          {completed && (
            <Badge variant="success" className="order-first">
              Completed
            </Badge>
          )}
        </div>
      )}

      {/* Always present so screen readers announce changes to it. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </Card>
  );
}
