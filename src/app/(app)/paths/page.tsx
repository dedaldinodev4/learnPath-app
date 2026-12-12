import type { Metadata } from "next";

import { PathCard } from "@/features/paths/components/path-card";
import { catalogIndex } from "@/data/catalog";
import { getPathCourses, getPathLessonIds } from "@/domain/catalog";

export const metadata: Metadata = {
  title: "Learning paths",
  description: "Ordered sequences of courses that build toward a goal.",
};

export default function PathsPage() {
  const { paths } = catalogIndex.catalog;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Learning paths</h1>
        <p className="max-w-2xl text-foreground-secondary">
          A path puts courses in a sensible order so you always know what to learn next.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {paths.map((path) => (
          <li key={path.id}>
            <PathCard
              path={path}
              courseCount={getPathCourses(catalogIndex, path).length}
              lessonIds={getPathLessonIds(catalogIndex, path)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
