import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { CurriculumModule } from "@/domain/curriculum";
import { formatDuration, pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";
import { LESSON_TYPE_LABELS } from "../utils/labels";


export function CourseCurriculum({
  modules,
  courseSlug,
}: {
  modules: readonly CurriculumModule[];
  courseSlug: string;
}) {
  return (
    <ol className="flex flex-col gap-4">
      {modules.map(({ module, lessons, estimatedMinutes }) => (
        <li key={module.id} className="overflow-hidden rounded-xl border bg-surface">
          <div className="flex flex-col gap-1 border-b p-5">
            <h3 className="text-base font-semibold text-foreground">
              Module {module.order}: {module.title}
            </h3>
            <p className="text-sm text-foreground-secondary">{module.description}</p>
            <p className="text-xs text-foreground-muted">
              {pluralize(lessons.length, "lesson")} · {formatDuration(estimatedMinutes)}
            </p>
          </div>
          <ol className="divide-y">
            {lessons.map((lesson) => (
              <li key={lesson.id} className="flex items-start gap-4 px-5 py-3">
                <span className="w-8 shrink-0 pt-0.5 text-sm tabular-nums text-foreground-muted">
                  {module.order}.{lesson.order}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-sm font-medium text-foreground">
                    <Link
                      href={routes.lesson(courseSlug, lesson.id)}
                      className="underline-offset-4 hover:underline"
                    >
                      {lesson.title}
                    </Link>
                  </p>
                  <p className="text-sm text-foreground-secondary">{lesson.summary}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge>{LESSON_TYPE_LABELS[lesson.contentType]}</Badge>
                  <span className="text-xs text-foreground-muted">
                    {formatDuration(lesson.estimatedMinutes)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
