import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";

import { CourseCurriculum } from "@/features/courses/components/course-curriculum";
import { EnrollmentPanel } from "@/features/courses/components/enrollment-panel";
import { CategoryIcon } from "@/features/courses/components/category-icon";

import { DIFFICULTY_LABELS } from "@/features/explore/utils/labels";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { catalog, catalogIndex } from "@/data/catalog";
import { getCourseBySlug } from "@/domain/catalog";
import { getCourseCurriculum } from "@/domain/curriculum";
import { formatDuration, pluralize } from "@/lib/format";

export function generateStaticParams() {
  return catalog.courses.map((course) => ({ courseSlug: course.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/courses/[courseSlug]">): Promise<Metadata> {
  const { courseSlug } = await params;
  const course = getCourseBySlug(catalogIndex, courseSlug);
  return course
    ? { title: course.title, description: course.shortDescription }
    : { title: "Course not found" };
}

export default function CoursePage({ params }: PageProps<"/courses/[courseSlug]">) {
  return (
    <Suspense fallback={<CoursePageSkeleton />}>
      <CourseContent params={params} />
    </Suspense>
  );
}

async function CourseContent({ params }: { params: Promise<{ courseSlug: string }> }) {
  const { courseSlug } = await params;
  const course = getCourseBySlug(catalogIndex, courseSlug);
  if (!course) notFound();

  const categoryName = catalogIndex.categoryById.get(course.categoryId)?.name ?? "";
  const curriculum = getCourseCurriculum(catalogIndex, course);
  const lessonCount = curriculum.reduce((total, entry) => total + entry.lessons.length, 0);

  const facts: [label: string, value: string][] = [
    ["Level", DIFFICULTY_LABELS[course.difficulty]],
    ["Duration", formatDuration(course.estimatedMinutes)],
    ["Modules", String(curriculum.length)],
    ["Lessons", String(lessonCount)],
    ["Category", categoryName],
    ["Instructor", course.instructor.name],
  ];

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-sm text-foreground-secondary">
          <li>
            <Link href="/explore" className="rounded-md underline-offset-4 hover:text-foreground hover:underline">
              Explore
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            {course.title}
          </li>
        </ol>
      </nav>

      <header className="flex max-w-3xl flex-col gap-4">
        <div className="flex items-center gap-3 text-sm text-foreground-secondary">
          <span className="flex size-10 items-center justify-center rounded-lg bg-elevated">
            <CategoryIcon categoryId={course.categoryId} className="size-5" />
          </span>
          {categoryName}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{course.title}</h1>
        <p className="text-lg text-foreground-secondary">{course.shortDescription}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{DIFFICULTY_LABELS[course.difficulty]}</Badge>
          {course.featured && <Badge variant="accent">Featured</Badge>}
          <span className="text-sm text-foreground-secondary">
            {formatDuration(course.estimatedMinutes)} · {pluralize(lessonCount, "lesson")}
          </span>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="about-heading" className="flex flex-col gap-3">
            <h2 id="about-heading" className="text-xl font-semibold">About this course</h2>
            <p className="max-w-3xl text-foreground-secondary">{course.description}</p>
          </section>

          <section aria-labelledby="outcomes-heading" className="flex flex-col gap-3">
            <h2 id="outcomes-heading" className="text-xl font-semibold">What you will learn</h2>
            <ul className="flex max-w-3xl flex-col gap-2">
              {course.learningOutcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-3 text-foreground-secondary">
                  <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
                  {outcome}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="prereq-heading" className="flex flex-col gap-3">
            <h2 id="prereq-heading" className="text-xl font-semibold">Prerequisites</h2>
            {course.prerequisites.length === 0 ? (
              <p className="text-foreground-secondary">No prerequisites.</p>
            ) : (
              <ul className="flex max-w-3xl list-disc flex-col gap-1 pl-5 text-foreground-secondary">
                {course.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="curriculum-heading" className="flex flex-col gap-4">
            <h2 id="curriculum-heading" className="text-xl font-semibold">Curriculum</h2>
            <CourseCurriculum modules={curriculum} courseSlug={course.slug} />
          </section>
        </div>

        <aside className="flex flex-col gap-6 self-start lg:sticky lg:top-8">
          <EnrollmentPanel
            courseId={course.id}
            courseSlug={course.slug}
            courseTitle={course.title}
            lessonIds={curriculum.flatMap((entry) => entry.lessons.map((lesson) => lesson.id))}
          />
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
          <Card>
            <h2 className="text-base font-semibold">Your instructor</h2>
            <p className="mt-3 font-medium">{course.instructor.name}</p>
            <p className="text-sm text-foreground-secondary">{course.instructor.title}</p>
            <p className="mt-3 text-sm text-foreground-secondary">{course.instructor.bio}</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function CoursePageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <Skeleton className="h-5 w-48" />
      <div className="flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-10 w-10" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-6 w-full" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    </div>
  );
}
