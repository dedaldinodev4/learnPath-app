"use client";

import Link from "next/link";
import { Compass } from "lucide-react";

import { useLearnerState } from "@/features/learner/utils/use-learner";
import { useNow } from "@/features/learner/utils/use-now";

import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

import { catalogIndex } from "@/data/catalog";
import {
  getActivePaths,
  getContinueLearning,
  getLearnerMetrics,
  getRecentActivity,
  getWeeklyActivity,
} from "@/domain/learner-selectors";
import { formatDuration } from "@/lib/format";

import { ActivePathsCard } from "./active-paths-card";
import { ContinueLearningCard } from "./continue-learning-card";
import { RecentActivityCard } from "./recent-activity-card";
import { WeeklyActivityCard } from "./weekly-activity-card";

function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <Skeleton className="h-6 w-56" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function DashboardView() {
  const state = useLearnerState();
  const now = useNow();

  // Same placeholder on the server and the first client render (hydration-safe).
  if (state === null || now === null) return <DashboardSkeleton />;

  if (state.enrollments.length === 0) {
    return (
      <EmptyState
        icon={Compass}
        title="Start your first course"
        description="Browse the catalog and enroll in a course. Your progress, weekly activity, and next steps will show up here."
        action={
          <Link href="/explore" className={buttonVariants()}>
            Explore courses
          </Link>
        }
      />
    );
  }

  const metrics = getLearnerMetrics(catalogIndex, state);
  const continueLearning = getContinueLearning(catalogIndex, state);
  const lessonModule = continueLearning
    ? catalogIndex.moduleById.get(continueLearning.lesson.moduleId)
    : undefined;
  const lessonNumber =
    continueLearning && lessonModule ? `${lessonModule.order}.${continueLearning.lesson.order}` : null;

  const tiles: [label: string, value: string][] = [
    ["Active courses", String(metrics.activeCourses)],
    ["Completed courses", String(metrics.completedCourses)],
    ["Lessons completed", String(metrics.lessonsCompleted)],
    ["Time learned", formatDuration(metrics.minutesLearned)],
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-lg text-foreground-secondary">
        Welcome back, {state.preferences.displayName}
      </p>

      <section aria-labelledby="numbers-heading">
        <h2 id="numbers-heading" className="sr-only">
          Your numbers
        </h2>
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tiles.map(([label, value]) => (
            <Card key={label} className="flex flex-col gap-1">
              <dt className="text-sm text-foreground-secondary">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums text-foreground">{value}</dd>
            </Card>
          ))}
        </dl>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <ContinueLearningCard data={continueLearning} lessonNumber={lessonNumber} />
          <ActivePathsCard paths={getActivePaths(catalogIndex, state)} />
        </div>
        <div className="flex flex-col gap-6">
          <WeeklyActivityCard week={getWeeklyActivity(state, now)} />
          <RecentActivityCard items={getRecentActivity(catalogIndex, state, 5)} />
        </div>
      </div>
    </div>
  );
}
