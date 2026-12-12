"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, CircleCheck } from "lucide-react";

import { useLearnerState } from "@/features/learner/utils/use-learner";
import { useNow } from "@/features/learner/utils/use-now";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

import { catalogIndex } from "@/data/catalog";
import { getEnrolledCourseSummaries } from "@/domain/learner-selectors";
import { getResumeLesson } from "@/domain/resume";

import {
  MY_LEARNING_VIEWS,
  getMyLearningCounts,
  selectMyLearningCourses,
  type MyLearningView,
} from "@/domain/my-learning";
import { pluralize } from "@/lib/format";
import { EnrolledCourseCard } from "./enrolled-course-card";


const VIEW_LABELS: Record<MyLearningView, string> = {
  active: "Active",
  completed: "Completed",
};

function MyLearningSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <Skeleton className="h-11 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-60 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function MyLearningView() {
  const state = useLearnerState();
  const now = useNow();
  const [view, setView] = useState<MyLearningView>("active");

  // Same placeholder on the server and the first client render (hydration-safe).
  if (state === null || now === null) return <MyLearningSkeleton />;

  const summaries = getEnrolledCourseSummaries(catalogIndex, state);

  if (summaries.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="You haven't enrolled in any courses yet"
        description="Browse the catalog and enroll in a course to start tracking your progress here."
        action={
          <Link href="/explore" className={buttonVariants()}>
            Explore courses
          </Link>
        }
      />
    );
  }

  const counts = getMyLearningCounts(summaries);
  const shown = selectMyLearningCourses(summaries, view);
  const countText =
    view === "active"
      ? `${pluralize(shown.length, "active course")}`
      : `${pluralize(shown.length, "completed course")}`;

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label="Show courses" className="flex gap-2">
        {MY_LEARNING_VIEWS.map((option) => (
          <Button
            key={option}
            variant={view === option ? "secondary" : "ghost"}
            aria-pressed={view === option}
            // Explicit name: it contains the visible text and adds the count in words.
            aria-label={`${VIEW_LABELS[option]}, ${pluralize(counts[option], "course")}`}
            onClick={() => setView(option)}
          >
            {VIEW_LABELS[option]}
            <span className="tabular-nums text-foreground-secondary">
              {counts[option]}
            </span>
          </Button>
        ))}
      </div>

      <p role="status" className="text-sm text-foreground-secondary">
        {countText}
      </p>

      {shown.length === 0 ? (
        view === "active" ? (
          <EmptyState
            icon={CircleCheck}
            headingLevel="h2"
            title="No active courses"
            description="You have finished everything you enrolled in. Find something new to learn."
            action={
              <Link href="/explore" className={buttonVariants()}>
                Explore courses
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={BookOpen}
            headingLevel="h2"
            title="No completed courses yet"
            description="Courses move here once you complete every lesson."
            action={
              <Button variant="secondary" onClick={() => setView("active")}>
                Show active courses
              </Button>
            }
          />
        )
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((summary) => {
            const target = getResumeLesson(catalogIndex, state, summary.course);
            return (
              <li key={summary.course.id}>
                <EnrolledCourseCard
                  summary={summary}
                  categoryName={catalogIndex.categoryById.get(summary.course.categoryId)?.name ?? ""}
                  resume={target ? { lessonId: target.lesson.id, lessonTitle: target.lesson.title } : null}
                  now={now}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
