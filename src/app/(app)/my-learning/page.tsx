import type { Metadata } from "next";

import { MyLearningView } from "@/features/my-learning/components/my-learning-view";

export const metadata: Metadata = { title: "My learning" };

export default function MyLearningPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">My learning</h1>
        <p className="max-w-2xl text-foreground-secondary">
          The courses you have enrolled in, and how far along you are.
        </p>
      </header>
      {/* Learner data lives in the browser, so the view renders a skeleton until it is read. */}
      <MyLearningView />
    </div>
  );
}
