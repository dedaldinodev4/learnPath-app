import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LESSON_TYPE_LABELS } from "@/features/courses/utils/labels";

import { LessonActions } from "@/features/player/components/lesson-actions";
import { LessonContent } from "@/features/player/components/lesson-content";
import { LessonPager } from "@/features/player/components/lesson-pager";
import { PlayerCurriculum } from "@/features/player/components/player-curriculum";
import { getLessonNavigation } from "@/features/player/domain/lesson-navigation";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { catalog, catalogIndex } from "@/data/catalog";
import { getCourseBySlug } from "@/domain/catalog";
import { getCourseCurriculum } from "@/domain/curriculum";
import { routes } from "@/lib/routes";
import { formatDuration } from "@/lib/format";

/** The lesson only counts when it belongs to the course named in the URL. */
function findLesson(courseSlug: string, lessonId: string) {
  const course = getCourseBySlug(catalogIndex, courseSlug);
  const lesson = catalogIndex.lessonById.get(lessonId);
  return course && lesson && lesson.courseId === course.id ? { course, lesson } : null;
}

export function generateStaticParams() {
  return catalog.lessons.flatMap((lesson) => {
    const course = catalogIndex.courseById.get(lesson.courseId);
    return course ? [{ courseSlug: course.slug, lessonId: lesson.id }] : [];
  });
}

export async function generateMetadata({
  params,
}: PageProps<"/learn/[courseSlug]/[lessonId]">): Promise<Metadata> {
  const { courseSlug, lessonId } = await params;
  const found = findLesson(courseSlug, lessonId);
  return found
    ? { title: found.lesson.title, description: found.lesson.summary }
    : { title: "Lesson not found" };
}

export default function LessonPage({ params }: PageProps<"/learn/[courseSlug]/[lessonId]">) {
  // params are request-time data, so they are read inside Suspense. Known lessons are still
  // prerendered through generateStaticParams.
  return (
    <Suspense fallback={<LessonPageSkeleton />}>
      <LessonContentPage params={params} />
    </Suspense>
  );
}

async function LessonContentPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonId: string }>;
}) {
  const { courseSlug, lessonId } = await params;
  const found = findLesson(courseSlug, lessonId);
  if (!found) notFound();
  const { course, lesson } = found;

  const navigation = getLessonNavigation(catalogIndex, course, lesson.id);
  if (!navigation) notFound();

  const curriculum = getCourseCurriculum(catalogIndex, course);
  const lessonModule = curriculum.find((entry) => entry.module.id === lesson.moduleId)?.module;
  const lessonNumber = lessonModule ? `${lessonModule.order}.${lesson.order}` : String(lesson.order);

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-foreground-secondary">
          <li>
            <Link href={routes.course(course.slug)} className="rounded-md underline-offset-4 hover:text-foreground hover:underline">
              {course.title}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            Lesson {lessonNumber}
          </li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="flex min-w-0 flex-col gap-8">
          <header className="flex max-w-3xl flex-col gap-3">
            <p className="text-sm text-foreground-secondary">
              {lessonModule ? `Module ${lessonModule.order}: ${lessonModule.title}` : ""}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1>
            <p className="text-lg text-foreground-secondary">{lesson.summary}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{LESSON_TYPE_LABELS[lesson.contentType]}</Badge>
              <span className="text-sm text-foreground-secondary">
                {formatDuration(lesson.estimatedMinutes)} · Lesson {navigation.position} of {navigation.total}
              </span>
            </div>
          </header>

          <LessonContent blocks={lesson.content} />
          <LessonActions courseId={course.id} lessonId={lesson.id} />
          <LessonPager courseSlug={course.slug} navigation={navigation} />
        </article>

        <aside aria-labelledby="curriculum-heading" className="flex flex-col gap-4 self-start lg:sticky lg:top-8">
          <h2 id="curriculum-heading" className="text-base font-semibold">
            Course content
          </h2>
          <PlayerCurriculum
            courseSlug={course.slug}
            courseTitle={course.title}
            currentLessonId={lesson.id}
            modules={curriculum.map(({ module, lessons }) => ({
              id: module.id,
              title: module.title,
              order: module.order,
              lessons: lessons.map((item) => ({ id: item.id, title: item.title, order: item.order })),
            }))}
          />
        </aside>
      </div>
    </div>
  );
}

function LessonPageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <Skeleton className="h-5 w-56" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  );
}
