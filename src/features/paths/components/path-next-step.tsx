"use client";

import Link from "next/link";

import { useLearnerState } from "@/features/learner/utils/use-learner";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";

import { routes } from "@/lib/routes";
import { catalogIndex } from "@/data/catalog";
import { getPathProgress } from "@/domain/path-progress";
import type { PathId } from "@/domain/types";

/** The next lesson on a path. It opens the course page until the lesson player exists. */
export function PathNextStep({ pathId }: { pathId: PathId }) {
  const state = useLearnerState();
  const path = catalogIndex.pathById.get(pathId);

  if (state === null) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-11 w-36" />
      </div>
    );
  }
  if (!path) return null;

  const { progress, next, isStarted } = getPathProgress(catalogIndex, state, path);

  if (progress.isComplete || next === null) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="success">Completed</Badge>
        <p className="text-sm text-foreground-secondary">You have finished every lesson on this path.</p>
      </div>
    );
  }

  const action = isStarted ? "Continue path" : "Start path";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-foreground-secondary">{isStarted ? "Next step" : "Start here"}</p>
        <p className="font-medium text-foreground">{next.course.title}</p>
        <p className="text-sm text-foreground-secondary">{next.lesson.title}</p>
      </div>
      <Link
        href={routes.lesson(next.course.slug, next.lesson.id)}
        aria-label={`${action}: ${next.course.title}, ${next.lesson.title}`}
        className={cn(buttonVariants(), "self-start")}
      >
        {action}
      </Link>
    </div>
  );
}
