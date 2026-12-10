import Link from "next/link";
import { Compass } from "lucide-react";
import type { Metadata } from "next";

import { buttonVariants } from "@/components/ui/button-variants";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-1 items-center px-4 py-12">
      <EmptyState
        className="w-full"
        icon={Compass}
        headingLevel="h1"
        title="Page not found"
        description="This page does not exist or may have moved. Head back to your dashboard to keep learning."
        action={
          <Link href="/dashboard" className={buttonVariants()}>
            Go to dashboard
          </Link>
        }
      />
    </main>
  );
}
