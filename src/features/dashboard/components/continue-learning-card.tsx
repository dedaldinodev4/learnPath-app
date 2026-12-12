import Link from "next/link";

import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

import type { ContinueLearning } from "@/domain/learner-selectors";
import { pluralize } from "@/lib/format";

interface ContinueLearningCardProps {
  data: ContinueLearning | null;
  lessonNumber: string | null;
}

/** The action opens the course page; it becomes "Continue lesson" once the player exists. */
export function ContinueLearningCard({ data, lessonNumber }: ContinueLearningCardProps) {
  if (data === null) {
    return (
      <Card className="flex flex-col gap-3" aria-labelledby="continue-heading">
        <h2 id="continue-heading" className="text-base font-semibold">
          Continue learning
        </h2>
        <p className="text-sm text-foreground-secondary">
          You have finished every course you enrolled in. Find your next one.
        </p>
        <Link href="/explore" className={cn(buttonVariants({ variant: "secondary" }), "self-start")}>
          Explore courses
        </Link>
      </Card>
    );
  }

  const { course, lesson, progress, isResume } = data;
  const startLabel =
    isResume || progress.completedLessons > 0 ? "Continue lesson" : "Start course";
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="continue-heading">
      <div className="flex flex-col gap-1">
        <h2 id="continue-heading" className="text-base font-semibold">
          Continue learning
        </h2>
        <p className="text-sm text-foreground-secondary">
          {isResume ? "Resume where you left off" : "Up next"}
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-lg font-semibold text-foreground">{course.title}</p>
        <p className="text-sm text-foreground-secondary">
          {lessonNumber ? `Lesson ${lessonNumber}: ` : ""}
          {lesson.title}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Progress label={`${course.title} progress`} value={progress.percent} showValue />
        <p className="text-sm text-foreground-secondary">
          {progress.completedLessons} of {pluralize(progress.totalLessons, "lesson")} complete
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={routes.lesson(course.slug, lesson.id)}
          aria-label={`${startLabel}: ${lesson.title}`}
          className={buttonVariants()}
        >
          {startLabel}
        </Link>
        <Link
          href={routes.course(course.slug)}
          aria-label={`View course: ${course.title}`}
          className={buttonVariants({ variant: "secondary" })}
        >
          View course
        </Link>
      </div>
    </Card>
  );
}
