"use client";

import { useSyncExternalStore } from "react";
import { createLazyStore } from "@/lib/lazy-store";

/**
 * The time this tab first asked for the clock, fixed for the session. Reading the clock
 * during render would be impure and would differ between server and client, so it goes
 * through a store. null on the server and during hydration, like useLearnerState.
 * A dashboard left open across midnight keeps the old "today" until reload.
 */
const clock = createLazyStore(() => new Date());

const getServerSnapshot = (): Date | null => null;

export function useNow(): Date | null {
  return useSyncExternalStore<Date | null>(clock.subscribe, clock.getSnapshot, getServerSnapshot);
}
