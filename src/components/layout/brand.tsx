import { GraduationCap } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-2 rounded-md font-semibold tracking-tight"
    >
      <span className="flex size-8 items-center justify-center rounded-md bg-accent text-accent-foreground">
        <GraduationCap className="size-5" aria-hidden="true" />
      </span>
      LearnPath
    </Link>
  );
}
