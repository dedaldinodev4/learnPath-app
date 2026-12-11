import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CourseCard } from "@/features/explore/components/course-card";
import { ExploreFilters } from "@/features/explore/components/explore-filters";
import { buttonVariants } from "@/components/ui/button-variants";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogIndex } from "@/data/catalog";
import { getCourseLessonIds } from "@/domain/catalog";
import { discoverCourses, getFacetCounts, hasActiveFilters } from "@/domain/discovery";
import { parseDiscoveryParams, type RawSearchParams } from "@/domain/discovery-params";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = { title: "Explore courses" };

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Explore courses</h1>
        <p className="max-w-2xl text-foreground-secondary">
          Search the catalog, narrow it down, and find your next course.
        </p>
      </header>
      {/* searchParams are request-time data, so the results stream in behind Suspense. */}
      <Suspense fallback={<ExploreSkeleton />}>
        <ExploreContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ExploreContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const { filters, sort } = parseDiscoveryParams(await searchParams, catalogIndex);
  const result = discoverCourses(catalogIndex, filters, sort);
  const counts = getFacetCounts(catalogIndex, filters);

  const summary = hasActiveFilters(filters)
    ? `Showing ${result.count} of ${pluralize(result.totalCount, "course")}`
    : pluralize(result.totalCount, "course");

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <ExploreFilters
        filters={filters}
        sort={sort}
        counts={counts}
        categories={catalogIndex.catalog.categories}
      />

      <section aria-labelledby="results-heading" className="flex flex-col gap-4">
        <h2 id="results-heading" className="sr-only">
          Results
        </h2>
        <p role="status" className="text-sm text-foreground-secondary">
          {summary}
        </p>

        {result.count === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No courses match your search"
            description="Try a different search term, or remove a filter to see more courses."
            action={
              <Link href="/explore" className={buttonVariants({ variant: "secondary" })}>
                Clear all filters
              </Link>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {result.courses.map((course) => (
              <li key={course.id}>
                <CourseCard
                  course={course}
                  categoryName={catalogIndex.categoryById.get(course.categoryId)?.name ?? ""}
                  lessonCount={getCourseLessonIds(catalogIndex, course).length}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ExploreSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
