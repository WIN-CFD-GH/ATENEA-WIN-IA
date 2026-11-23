import { Circle, CircleCheck } from "lucide-react";

import { RUBRIC } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";
import type { DetectionMap } from "@/lib/voice/heuristics";

/**
 * Presentational: the rubric as a live checklist (Balto-style). A criterion
 * ticks as soon as the advisor's words show one of its signals; the quote is
 * the first utterance that triggered it.
 */
export function LiveChecklist({ detection }: { detection: DetectionMap }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-xs p-0">
      {RUBRIC.map((criterion) => {
        const { hits, total, quote } = detection[criterion.id];
        const done = hits > 0;
        return (
          <li
            key={criterion.id}
            className={cn(
              "flex items-start gap-sm rounded-panel px-md py-sm transition-colors duration-(--motion-fast)",
              done ? "bg-tint-ready-bg" : "bg-white/70",
            )}
          >
            {done ? (
              <CircleCheck aria-hidden="true" className="mt-[2px] size-4 shrink-0 text-tint-ready-ink" />
            ) : (
              <Circle aria-hidden="true" className="mt-[2px] size-4 shrink-0 text-ink-faint" />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-3xs">
              <div className="flex items-baseline justify-between gap-sm">
                <span className={cn("text-label font-medium", done ? "text-tint-ready-ink" : "text-ink")}>
                  {criterion.shortLabel}
                  <span className="sr-only">{done ? ": detectado" : ": pendiente"}</span>
                </span>
                <span className="text-micro tabular-nums text-ink-muted">
                  {hits}/{total} señales · peso {criterion.weight}%
                </span>
              </div>
              {quote === undefined ? (
                <span className="text-micro text-ink-muted">{criterion.lookFor.join(" · ")}</span>
              ) : (
                <span className="truncate text-micro text-ink-muted" title={quote}>
                  “{quote}”
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
