import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";

// Route group: wraps every app page in the shell without changing URLs.
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
