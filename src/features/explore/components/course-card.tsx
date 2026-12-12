import Link from "next/link";
import { CategoryIcon } from "@/features/courses/components/category-icon";

import { Badge } from "@/components/ui/badge";
import { CardTitle } from "@/components/ui/card";

import { formatDuration, pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";
import type { Course } from "@/domain/types";

import { DIFFICULTY_LABELS } from "../utils/labels";


interface CourseCardProps {
  course: Course;
  categoryName: string;
  lessonCount: number;
}


export function CourseCard({ course, categoryName, lessonCount }: CourseCardProps) {
  return (
    // Not <Card>: this layout needs an edge-to-edge cover, and Card's padding cannot be overridden.
    <div className="relative flex h-full flex-col gap-4 overflow-hidden rounded-xl border bg-surface transition-colors hover:border-foreground-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <div className="flex h-24 items-center justify-center bg-elevated text-foreground-secondary">
        <CategoryIcon categoryId={course.categoryId} className="size-8" />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-5 pb-5">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-foreground-secondary">{categoryName}</p>
          <CardTitle as="h3">
            <Link
              href={routes.course(course.slug)}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {course.title}
            </Link>
          </CardTitle>
          <p className="text-sm text-foreground-secondary">{course.shortDescription}</p>
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{DIFFICULTY_LABELS[course.difficulty]}</Badge>
            {course.featured && <Badge variant="accent">Featured</Badge>}
          </div>
          <p className="text-sm text-foreground-secondary">
            {formatDuration(course.estimatedMinutes)} · {pluralize(lessonCount, "lesson")} ·{" "}
            {course.instructor.name}
          </p>
        </div>
      </div>
    </div>
  );
}
