import { Card } from "@/components/ui/card";
import type { RecentActivityItem } from "@/domain/learner-selectors";

const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function describe(item: RecentActivityItem): { title: string; detail: string } {
  switch (item.type) {
    case "enrolled":
      return { title: `Enrolled in ${item.courseTitle}`, detail: "" };
    case "lesson_completed":
      return { title: `Completed ${item.lessonTitle ?? "a lesson"}`, detail: item.courseTitle };
    case "note_added":
      return { title: `Added a note on ${item.lessonTitle ?? "a lesson"}`, detail: item.courseTitle };
  }
}

export function RecentActivityCard({ items }: { items: readonly RecentActivityItem[] }) {
  return (
    <Card className="flex flex-col gap-4" aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="text-base font-semibold">
        Recent activity
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-foreground-secondary">Nothing yet. Your activity will appear here.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const { title, detail } = describe(item);
            return (
              <li key={item.id} className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col">
                  <p className="text-sm font-medium text-foreground">{title}</p>
                  {detail && <p className="text-sm text-foreground-secondary">{detail}</p>}
                </div>
                <time
                  dateTime={item.occurredAt}
                  className="shrink-0 text-sm tabular-nums text-foreground-muted"
                >
                  {dateFormatter.format(new Date(item.occurredAt))}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
