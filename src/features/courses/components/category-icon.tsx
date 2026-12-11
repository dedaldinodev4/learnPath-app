import {
  BookOpen,
  Briefcase,
  ChartNoAxesCombined,
  Code,
  ListChecks,
  Palette,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "software-development": Code,
  "data-ai": ChartNoAxesCombined,
  design: Palette,
  business: Briefcase,
  productivity: ListChecks,
};

/** Courses have no remote images; the category icon is the designed fallback cover. Decorative. */
export function CategoryIcon({
  categoryId,
  className,
}: {
  categoryId: string;
  className?: string;
}) {
  const Icon = CATEGORY_ICONS[categoryId] ?? BookOpen;
  return <Icon className={className} aria-hidden="true" />;
}
