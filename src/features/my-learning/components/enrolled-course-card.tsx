import Link from "next/link";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/date";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

import type { CourseStatus, EnrolledCourseSummary } from "@/domain/learner-selectors";

const STATUS_BADGES: Record<CourseStatus, { label: string; variant: BadgeVariant }> = {
  "not-started": { label: "Not started", variant: "neutral" },
  "in-progress": { label: "In progress", variant: "accent" },
  completed: { label: "Completed", variant: "success" },
};

interface EnrolledCourseCardProps {
  summary: EnrolledCourseSummary;
  categoryName: string;
  /** The lesson "Continue" opens, or null when the course is finished. */
  resume: { lessonId: string; lessonTitle: string } | null;
  now: Date;
}

export function EnrolledCourseCard({ summary, categoryName, resume, now }: EnrolledCourseCardProps) {
  const { course, progress, status, lastActivityAt, enrolledAt } = summary;
  const badge = STATUS_BADGES[status];
  const primaryLabel = status === "not-started" ? "Start course" : status === "in-progress" ? "Continue" : null;
  const activityText =
    status === "not-started"
      ? `Enrolled ${formatShortDate(enrolledAt, now)}`
      : `Last activity ${formatShortDate(lastActivityAt, now)}`;

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs font-medium text-foreground-secondary">{categoryName}</p>
          <h2 className="text-lg font-semibold text-foreground">{course.title}</h2>
        </div>
        <Badge variant={badge.variant} className="shrink-0 whitespace-nowrap">
          {badge.label}
        </Badge>
      </div>

      <div className="flex flex-col gap-1.5">
        <Progress label={`${course.title} progress`} value={progress.percent} showValue />
        <p className="text-sm text-foreground-secondary">
          {progress.completedLessons} of {pluralize(progress.totalLessons, "lesson")} complete
        </p>
      </div>

      <div className="flex flex-col gap-1 text-sm text-foreground-secondary">
        {resume && <p>Next: {resume.lessonTitle}</p>}
        <p>{activityText}</p>
      </div>

      {/* Several cards share these labels, so each name carries the course title. */}
      <div className="mt-auto flex flex-wrap gap-2">
        {resume && primaryLabel && (
          <Link
            href={routes.lesson(course.slug, resume.lessonId)}
            aria-label={`${primaryLabel}: ${course.title}`}
            className={buttonVariants()}
          >
            {primaryLabel}
          </Link>
        )}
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
