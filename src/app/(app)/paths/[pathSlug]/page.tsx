import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DIFFICULTY_LABELS } from "@/features/explore/utils/labels";

import { CourseEnrollmentStatus } from "@/features/paths/components/course-enrollment-status";
import { LessonGroupProgress } from "@/features/paths/components/lesson-group-progress";
import { PathNextStep } from "@/features/paths/components/path-next-step";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { catalog, catalogIndex } from "@/data/catalog";
import {
  getCourseLessonIds,
  getPathBySlug,
  getPathLessonIds,
  getPathStages,
  getStageCourses,
} from "@/domain/catalog";
import { formatDuration, pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  return catalog.paths.map((path) => ({ pathSlug: path.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/paths/[pathSlug]">): Promise<Metadata> {
  const { pathSlug } = await params;
  const path = getPathBySlug(catalogIndex, pathSlug);
  return path
    ? { title: path.title, description: path.description }
    : { title: "Path not found" };
}

export default function PathPage({ params }: PageProps<"/paths/[pathSlug]">) {
  // params are request-time data, so they are read inside Suspense. Known slugs are still
  // prerendered through generateStaticParams.
  return (
    <Suspense fallback={<PathPageSkeleton />}>
      <PathContent params={params} />
    </Suspense>
  );
}

async function PathContent({ params }: { params: Promise<{ pathSlug: string }> }) {
  const { pathSlug } = await params;
  const path = getPathBySlug(catalogIndex, pathSlug);
  if (!path) notFound();

  const stages = getPathStages(catalogIndex, path);
  const pathLessonIds = getPathLessonIds(catalogIndex, path);
  const courseCount = stages.reduce((total, stage) => total + stage.courseIds.length, 0);

  const facts: [label: string, value: string][] = [
    ["Level", DIFFICULTY_LABELS[path.level]],
    ["Duration", formatDuration(path.estimatedMinutes)],
    ["Stages", String(stages.length)],
    ["Courses", String(courseCount)],
    ["Lessons", String(pathLessonIds.length)],
  ];

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-sm text-foreground-secondary">
          <li>
            <Link href="/paths" className="rounded-md underline-offset-4 hover:text-foreground hover:underline">
              Paths
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            {path.title}
          </li>
        </ol>
      </nav>

      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{path.title}</h1>
        <p className="text-lg text-foreground-secondary">{path.description}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{DIFFICULTY_LABELS[path.level]}</Badge>
          <span className="text-sm text-foreground-secondary">
            {pluralize(courseCount, "course")} · {formatDuration(path.estimatedMinutes)}
          </span>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="stages-heading" className="flex min-w-0 flex-col gap-4">
          <h2 id="stages-heading" className="text-xl font-semibold">
            Stages
          </h2>
          <ol className="flex flex-col gap-6">
            {stages.map((stage) => {
              const courses = getStageCourses(catalogIndex, stage);
              const stageLessonIds = courses.flatMap((course) => getCourseLessonIds(catalogIndex, course));
              return (
                <li key={stage.id} className="flex flex-col gap-4 rounded-xl border bg-surface p-5">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-base font-semibold text-foreground">
                      Stage {stage.order}: {stage.title}
                    </h3>
                    <p className="text-sm text-foreground-secondary">{stage.description}</p>
                  </div>
                  <LessonGroupProgress lessonIds={stageLessonIds} label={`${stage.title} progress`} />
                  <ul className="flex flex-col divide-y rounded-lg border bg-background">
                    {courses.map((course) => (
                      <li key={course.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 flex-col gap-1">
                          <Link
                            href={routes.course(course.slug)}
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                          >
                            {course.title}
                          </Link>
                          <p className="text-sm text-foreground-secondary">{course.shortDescription}</p>
                          <p className="text-sm text-foreground-muted">
                            {DIFFICULTY_LABELS[course.difficulty]} · {formatDuration(course.estimatedMinutes)}
                          </p>
                        </div>
                        <div className="sm:w-48 sm:shrink-0">
                          <CourseEnrollmentStatus courseId={course.id} title={course.title} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="flex flex-col gap-6 self-start lg:sticky lg:top-8">
          <Card className="flex flex-col gap-4">
            <h2 className="text-base font-semibold">Your progress</h2>
            <LessonGroupProgress lessonIds={pathLessonIds} label={`${path.title} progress`} />
            <PathNextStep pathId={path.id} />
          </Card>
          <Card>
            <h2 className="text-base font-semibold">At a glance</h2>
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-foreground-secondary">{label}</dt>
                  <dd className="text-right font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function PathPageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <Skeleton className="h-5 w-40" />
      <div className="flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-6 w-full" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-96 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
