import { Info } from "lucide-react";
import type { LessonContentBlock } from "@/domain/types";

/** Renders a lesson's structured content. Server component: it is static text. */
export function LessonContent({ blocks }: { blocks: readonly LessonContentBlock[] }) {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      {blocks.map((block, position) => {
        switch (block.type) {
          case "heading":
            return (
              <h2 key={position} className="mt-2 text-xl font-semibold text-foreground">
                {block.text}
              </h2>
            );
          case "paragraph":
            return (
              <p key={position} className="text-base leading-7 text-foreground">
                {block.text}
              </p>
            );
          case "list":
            return (
              <ul key={position} className="flex list-disc flex-col gap-2 pl-5 text-base leading-7 text-foreground">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "callout":
            return (
              <div key={position} role="note" className="flex gap-3 rounded-xl border bg-elevated p-4">
                <Info className="mt-0.5 size-5 shrink-0 text-foreground-secondary" aria-hidden="true" />
                <p className="text-base leading-7 text-foreground">{block.text}</p>
              </div>
            );
        }
      })}
    </div>
  );
}
