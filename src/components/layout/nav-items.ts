import {
  BookOpen,
  ChartColumn,
  Compass,
  LayoutDashboard,
  NotebookPen,
  Route,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /**
   * false = the page is not built yet, so it renders as a disabled "Soon" item
   * instead of a dead link. Flip to true in the task that builds the route.
   */
  available: boolean;
  /** Extra route prefixes that should highlight this item (e.g. course pages under Explore). */
  alsoActiveFor?: readonly string[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, available: true },
  { label: "Explore", href: "/explore", icon: Compass, available: false, alsoActiveFor: ["/courses"] },
  { label: "My Learning", href: "/my-learning", icon: BookOpen, available: false, alsoActiveFor: ["/learn"] },
  { label: "Paths", href: "/paths", icon: Route, available: false },
  { label: "Progress", href: "/progress", icon: ChartColumn, available: false },
  { label: "Notes", href: "/notes", icon: NotebookPen, available: false },
  { label: "Settings", href: "/settings", icon: Settings, available: false },
];

/** True when `pathname` is the item's route or nested under it (matched on "/" boundaries). */
export function isActiveRoute(pathname: string, item: NavItem): boolean {
  return [item.href, ...(item.alsoActiveFor ?? [])].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
