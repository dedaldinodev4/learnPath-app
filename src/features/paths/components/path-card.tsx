import Link from "next/link";

import { DIFFICULTY_LABELS } from "@/features/explore/utils/labels";

import { Badge } from "@/components/ui/badge";
import { CardTitle } from "@/components/ui/card";

import { formatDuration, pluralize } from "@/lib/format";
import type { LearningPath, LessonId } from "@/domain/types";

import { LessonGroupProgress } from "./lesson-group-progress";

interface PathCardProps {
  path: LearningPath;
  courseCount: number;
  lessonIds: readonly LessonId[];
}

/** Static info is server-rendered; only the progress bar is a client island. */
export function PathCard({ path, courseCount, lessonIds }: PathCardProps) {
  return (
    // Whole-card link stretched from the title (one tab stop), like the course cards.
    <div className="relative flex h-full flex-col gap-4 rounded-xl border bg-surface p-5 transition-colors hover:border-foreground-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <div className="flex flex-col gap-2">
        <CardTitle as="h2" className="text-lg">
          <Link href={`/paths/${path.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {path.title}
          </Link>
        </CardTitle>
        <p className="text-sm text-foreground-secondary">{path.description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{DIFFICULTY_LABELS[path.level]}</Badge>
        <span className="text-sm text-foreground-secondary">
          {pluralize(courseCount, "course")} · {formatDuration(path.estimatedMinutes)}
        </span>
      </div>
      <div className="mt-auto">
        <LessonGroupProgress lessonIds={lessonIds} label={`${path.title} progress`} />
      </div>
    </div>
  );
}
