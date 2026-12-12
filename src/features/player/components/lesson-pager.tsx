import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { routes } from "@/lib/routes";
import { cn } from "@/lib/cn";
import type { LessonNavigation } from "@/features/player/domain/lesson-navigation";

const linkClass =
  "flex flex-col gap-1 rounded-xl border bg-surface p-4 transition-colors hover:border-foreground-muted";

interface LessonPagerProps {
  courseSlug: string;
  navigation: LessonNavigation;
}

/** Previous and next lesson, across modules. At the end of the course, "next" is the course page. */
export function LessonPager({ courseSlug, navigation }: LessonPagerProps) {
  const { previous, next } = navigation;

  return (
    <nav aria-label="Lesson navigation" className="grid gap-4 sm:grid-cols-2">
      {previous ? (
        <Link href={routes.lesson(courseSlug, previous.id)} className={linkClass}>
          <span className="flex items-center gap-1 text-sm text-foreground-secondary">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous lesson
          </span>
          <span className="font-medium text-foreground">{previous.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}

      {next ? (
        <Link href={routes.lesson(courseSlug, next.id)} className={cn(linkClass, "sm:items-end sm:text-right")}>
          <span className="flex items-center gap-1 text-sm text-foreground-secondary">
            Next lesson
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
          <span className="font-medium text-foreground">{next.title}</span>
        </Link>
      ) : (
        <Link href={routes.course(courseSlug)} className={cn(linkClass, "sm:items-end sm:text-right")}>
          <span className="text-sm text-foreground-secondary">You reached the end</span>
          <span className="font-medium text-foreground">Back to the course</span>
        </Link>
      )}
    </nav>
  );
}
