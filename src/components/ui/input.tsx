import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";


export function Input({
  className,
  type = "text",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "h-11 w-full rounded-md border border-foreground-muted bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
