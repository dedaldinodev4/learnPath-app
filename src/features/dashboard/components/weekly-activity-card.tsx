import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { WeeklyActivity } from "@/domain/learner-selectors";
import { clampPercent } from "@/lib/percent";

const weekdayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });

function weekdayOf(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  return weekdayFormatter.format(new Date(year, month - 1, day));
}

/**
 * A plain-HTML bar chart: no chart library needed for seven bars. The bars are
 * decorative; each day's number is visible text and also read out in full by screen readers.
 */
export function WeeklyActivityCard({ week }: { week: WeeklyActivity }) {
  const scaleMax = Math.max(1, ...week.days.map((day) => day.minutes));
  const goalPercent = clampPercent((week.totalMinutes * 100) / Math.max(1, week.goalMinutes));

  return (
    <Card className="flex flex-col gap-4" aria-labelledby="weekly-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="weekly-heading" className="text-base font-semibold">
          This week
        </h2>
        {week.goalReached && <Badge variant="success">Goal reached</Badge>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Progress label="Weekly goal progress" value={goalPercent} showValue />
        <p className="text-sm text-foreground-secondary">
          {week.totalMinutes} of {week.goalMinutes} minutes in the last 7 days
        </p>
      </div>

      <ol className="flex items-end gap-2">
        {week.days.map((day, position) => {
          const isToday = position === week.days.length - 1;
          const label = isToday ? "Today" : weekdayOf(day.date);
          return (
            <li
              key={day.date}
              aria-current={isToday ? "date" : undefined}
              className="flex flex-1 flex-col items-center gap-1"
            >
              <span className="sr-only">
                {label}: {day.minutes} minutes
              </span>
              <span aria-hidden="true" className="text-xs tabular-nums text-foreground-secondary">
                {day.minutes}
              </span>
              <span aria-hidden="true" className="flex h-16 w-full items-end">
                <span
                  className={day.minutes === 0 ? "h-0.5 w-full rounded-full bg-subtle" : "w-full rounded-md bg-accent"}
                  style={day.minutes === 0 ? undefined : { height: `${(day.minutes / scaleMax) * 100}%` }}
                />
              </span>
              <span
                aria-hidden="true"
                className={isToday ? "text-xs font-medium text-foreground" : "text-xs text-foreground-muted"}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
