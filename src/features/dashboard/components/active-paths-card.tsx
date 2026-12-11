import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ActivePath } from "@/domain/learner-selectors";

/** Paths are not links yet; the Paths pages arrive in Phase 4. */
export function ActivePathsCard({ paths }: { paths: readonly ActivePath[] }) {
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="paths-heading">
      <h2 id="paths-heading" className="text-base font-semibold">
        Active paths
      </h2>
      {paths.length === 0 ? (
        <p className="text-sm text-foreground-secondary">
          Paths group courses into a sequence. Enroll in a course that belongs to one and it will show up here.
        </p>
      ) : (
        <ul className="flex flex-col gap-5">
          {paths.map(({ path, progress, next }) => (
            <li key={path.id} className="flex flex-col gap-2">
              <p className="font-medium text-foreground">{path.title}</p>
              <Progress label={`${path.title} progress`} value={progress.percent} showValue />
              {next && (
                <p className="text-sm text-foreground-secondary">
                  Next: {next.course.title}, {next.lesson.title}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
