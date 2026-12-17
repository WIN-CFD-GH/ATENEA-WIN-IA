"use client";

import { useEffect, useRef, useState } from "react";

import { fitCoachTurns } from "@/lib/coach/client";
import type { CoachResponse, CoachTurn } from "@/lib/coach/types";

export type AdaptedLine = {
  /** Text received so far. */
  text: string;
  /** False while tokens are still arriving. */
  done: boolean;
};

type Stored = { tip: CoachResponse; line: AdaptedLine | null };

/** Strips quote marks a model may wrap around the finished line. */
function tidy(text: string): string {
  return text.trim().replace(/^["“”«»'‘’]+|["“”«»'‘’]+$/g, "").trim();
}

/**
 * Container logic for the adaptive suggested line: for every new tip, stream
 * `/api/coach/line` and expose the text as it arrives. Returns `null` until the
 * first token for the CURRENT tip (so the playbook line stays visible), and
 * again if the stream fails, so a truncated rewrite is never shown.
 * A newer tip aborts the stream in flight; stale chunks are ignored.
 */
export function useAdaptedLine({
  personaId,
  tip,
  enabled,
  getTurns,
}: {
  personaId: string;
  tip: CoachResponse | null;
  /** Coaching on and the call live. */
  enabled: boolean;
  getTurns: () => readonly CoachTurn[];
}): AdaptedLine | null {
  const [stored, setStored] = useState<Stored | null>(null);
  const sequenceRef = useRef(0);

  useEffect(() => {
    if (!enabled || tip === null || tip.source === "rules" || (tip.aiStatus !== undefined && tip.aiStatus !== "available")) {
      return;
    }
    const sequence = ++sequenceRef.current;
    const controller = new AbortController();
    const current = (): boolean => sequence === sequenceRef.current && !controller.signal.aborted;

    void (async () => {
      let text = "";
      try {
        const response = await fetch("/api/coach/line", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personaId, cardId: tip.primary.id, turns: fitCoachTurns(getTurns()) }),
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok || response.body === null) {
          await response.body?.cancel().catch(() => undefined);
          return;
        }
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        for (;;) {
          const { value, done } = await reader.read();
          if (!current()) {
            await reader.cancel().catch(() => undefined);
            return;
          }
          if (done) break;
          text += value;
          if (text.trim() !== "") setStored({ tip, line: { text, done: false } });
        }
        const final = tidy(text);
        setStored({ tip, line: final === "" ? null : { text: final, done: true } });
      } catch {
        // Aborted, network error or upstream failure mid-stream: fall back to the playbook line.
        if (current()) setStored({ tip, line: null });
      }
    })();

    return () => controller.abort();
  }, [enabled, getTurns, personaId, tip]);

  return enabled && tip !== null && stored?.tip === tip ? stored.line : null;
}
