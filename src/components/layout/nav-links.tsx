"use client";

import { usePathname } from "next/navigation";
import { NavListView } from "./nav-list";

/** Client wrapper that reads the current route. Always render inside Suspense. */
export function NavLinks() {
  const pathname = usePathname();
  return <NavListView pathname={pathname} />;
}
