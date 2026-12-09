import { Suspense } from "react";
import { NavLinks } from "./nav-links";
import { NavListView } from "./nav-list";

/**
 * Primary navigation landmark. usePathname() suspends on routes with dynamic params
 * (with cacheComponents), so the active-state list sits in Suspense; the fallback is
 * the same list without an active item.
 */
export function PrimaryNav() {
  return (
    <nav aria-label="Primary">
      <Suspense fallback={<NavListView pathname={null} />}>
        <NavLinks />
      </Suspense>
    </nav>
  );
}
