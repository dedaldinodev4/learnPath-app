import {
  BookOpen,
  Briefcase,
  ChartNoAxesCombined,
  Code,
  ListChecks,
  Palette,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { CardTitle } from "@/components/ui/card";

import { formatDuration, pluralize } from "@/lib/format";
import type { Course } from "@/domain/types";

import { DIFFICULTY_LABELS } from "../utils/labels";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "software-development": Code,
  "data-ai": ChartNoAxesCombined,
  design: Palette,
  business: Briefcase,
  productivity: ListChecks,
};

interface CourseCardProps {
  course: Course;
  categoryName: string;
  lessonCount: number;
}


export function CourseCard({ course, categoryName, lessonCount }: CourseCardProps) {
  const Icon = CATEGORY_ICONS[course.categoryId] ?? BookOpen;

  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden rounded-xl border bg-surface">
      <div className="flex h-24 items-center justify-center bg-elevated text-foreground-secondary">
        <Icon className="size-8" aria-hidden="true" />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-5 pb-5">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-foreground-secondary">{categoryName}</p>
          <CardTitle as="h3">{course.title}</CardTitle>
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
