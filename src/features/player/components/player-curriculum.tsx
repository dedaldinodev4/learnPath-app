"use client";

import Link from "next/link";
import { Circle, CircleCheck } from "lucide-react";

import { useLearnerState } from "@/features/learner/utils/use-learner";
import { LessonGroupProgress } from "@/features/paths/components/lesson-group-progress";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";
import type { LessonId } from "@/domain/types";

export interface CurriculumNavModule {
  id: string;
  title: string;
  order: number;
  lessons: { id: LessonId; title: string; order: number }[];
}

interface PlayerCurriculumProps {
  courseSlug: string;
  courseTitle: string;
  currentLessonId: LessonId;
  modules: readonly CurriculumNavModule[];
}

/**
 * The course outline beside the lesson. The links are in the server HTML; completion
 * marks appear once the learner's state is read (no mismatch on hydration).
 */
export function PlayerCurriculum({ courseSlug, courseTitle, currentLessonId, modules }: PlayerCurriculumProps) {
  const state = useLearnerState();
  const completed = new Set(
    state?.lessonProgress.filter((item) => item.completedAt !== null).map((item) => item.lessonId) ?? [],
  );
  const allLessonIds = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));

  return (
    <div className="flex flex-col gap-5">
      <LessonGroupProgress lessonIds={allLessonIds} label={`${courseTitle} progress`} />
      <ol className="flex flex-col gap-5">
        {modules.map((module) => (
          <li key={module.id} className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Module {module.order}: {module.title}
            </h3>
            <ol className="flex flex-col gap-0.5">
              {module.lessons.map((lesson) => {
                const isCurrent = lesson.id === currentLessonId;
                const isDone = completed.has(lesson.id);
                const number = `${module.order}.${lesson.order}`;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={routes.lesson(courseSlug, lesson.id)}
                      aria-current={isCurrent ? "page" : undefined}
                      aria-label={`${number} ${lesson.title}${isDone ? ", completed" : ""}`}
                      className={cn(
                        "flex items-start gap-3 rounded-md px-2 py-2 text-sm transition-colors",
                        isCurrent
                          ? "bg-subtle text-foreground"
                          : "text-foreground-secondary hover:bg-elevated hover:text-foreground",
                      )}
                    >
                      {isDone ? (
                        <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      ) : (
                        <Circle className="mt-0.5 size-4 shrink-0 text-foreground-muted" aria-hidden="true" />
                      )}
                      <span>
                        <span className="tabular-nums text-foreground-muted">{number}</span> {lesson.title}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
