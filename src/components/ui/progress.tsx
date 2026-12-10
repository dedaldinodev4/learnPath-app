import { cn } from "@/lib/cn";
import { clampPercent } from "@/lib/percent";

interface ProgressProps {
  value: number;
  label: string;
  showValue?: boolean;
  className?: string;
}

export function Progress({
  value,
  label,
  showValue = false,
  className,
}: ProgressProps) {
  const percent = clampPercent(value);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 flex-1 overflow-hidden rounded-full bg-subtle"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width]",
            percent === 100 ? "bg-success" : "bg-accent",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showValue && (
        <span className="w-10 text-right text-sm tabular-nums text-foreground-secondary">
          {percent}%
        </span>
      )}
    </div>
  );
}
