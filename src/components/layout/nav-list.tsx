import Link from "next/link";
import { NAV_ITEMS, isActiveRoute } from "./nav-items";

/**
 * Presentational nav list with no hooks, so it can render both with a known
 * pathname (active state) and as a Suspense fallback (pathname = null).
 */
export function NavListView({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const rowClass =
          "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium";

        if (!item.available) {
          return (
            <li key={item.href}>
              <span className={`${rowClass} text-foreground-muted`}>
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                <span className="rounded-md border px-1.5 py-0.5 text-xs font-normal">
                  Soon
                </span>
              </span>
            </li>
          );
        }

        const active = pathname !== null && isActiveRoute(pathname, item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`${rowClass} transition-colors ${
                active
                  ? "bg-subtle text-foreground"
                  : "text-foreground-secondary hover:bg-elevated hover:text-foreground"
              }`}
            >
              <Icon
                className={`size-5 shrink-0 ${active ? "text-accent" : ""}`}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
