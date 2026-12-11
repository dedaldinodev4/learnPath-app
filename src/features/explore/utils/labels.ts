import type { DurationBucket, SortOption } from "@/domain/discovery";
import type { Difficulty } from "@/domain/types";

export const DIFFICULTY_LABELS = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
} satisfies Record<Difficulty, string>;

export const DURATION_LABELS = {
  "under-2h": "Under 2 hours",
  "2h-plus": "2 hours or more",
} satisfies Record<DurationBucket, string>;

export const SORT_LABELS = {
  recommended: "Recommended",
  newest: "Newest",
  shortest: "Shortest first",
  longest: "Longest first",
  title: "Title A to Z",
} satisfies Record<SortOption, string>;
