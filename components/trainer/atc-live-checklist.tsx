"use client";

import { CheckCircle2, Circle, Clock } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ATC_RUBRIC } from "@/lib/domain/atc-rubric";
import { detectAtcCriteria } from "@/lib/voice/atc-heuristics";
import type { VoiceTurn } from "@/lib/voice/types";

export function AtcLiveChecklist({
  turns,
  greetingTimedOut,
}: {
  turns: readonly VoiceTurn[];
  greetingTimedOut: boolean;
}) {
  const advisorTexts = turns.filter((t) => t.role === "advisor").map((t) => t.text);
  const detection = detectAtcCriteria(advisorTexts);

  return (
    <Card eyebrow="Pauta de Calidad ATC" title="Checklist en vivo">
      {greetingTimedOut && advisorTexts.length === 0 ? (
        <div className="mb-sm flex items-center gap-xs rounded-md bg-orange-soft px-sm py-xs text-meta text-orange-text">
          <Clock aria-hidden="true" className="size-4 shrink-0" />
          <span>Pasaron 4 s sin iniciar el saludo — el cliente tomó la palabra.</span>
        </div>
      ) : null}
      <ul className="flex flex-col gap-xs">
        {ATC_RUBRIC.map((criterion) => {
          const item = detection[criterion.id];
          const done = item.hits > 0;
          return (
            <li key={criterion.id} className="flex items-start justify-between gap-sm text-meta">
              <span className="flex items-center gap-xs">
                {done ? (
                  <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-status-ready-text" />
                ) : (
                  <Circle aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />
                )}
                <span className={done ? "text-ink" : "text-ink-muted"}>{criterion.shortLabel}</span>
              </span>
              <span className="tabular-nums text-ink-muted">
                {item.hits}/{item.total} · {criterion.weight}%
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
