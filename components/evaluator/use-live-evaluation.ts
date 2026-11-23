"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { requestEvaluation, type EvaluationFailureReason } from "@/lib/evaluator/client";
import type { EvaluationRequest, TranscriptEvaluation } from "@/lib/evaluator/types";

export type LiveEvaluationState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; evaluation: TranscriptEvaluation }
  | { kind: "error"; reason: EvaluationFailureReason; message: string };

/** Runs one evaluation at a time against `/api/evaluate`, with an elapsed clock for progress UI. */
export function useLiveEvaluation() {
  const [state, setState] = useState<LiveEvaluationState>({ kind: "idle" });
  const [elapsedMs, setElapsedMs] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  useEffect(() => {
    if (state.kind !== "loading") return;
    const started = Date.now();
    const timer = window.setInterval(() => setElapsedMs(Date.now() - started), 250);
    return () => window.clearInterval(timer);
  }, [state.kind]);

  const run = useCallback(async (request: EvaluationRequest) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setElapsedMs(0);
    setState({ kind: "loading" });
    const result = await requestEvaluation(request, controller.signal);
    if (controller.signal.aborted) return;
    setState(
      result.ok ? { kind: "done", evaluation: result.evaluation } : { kind: "error", reason: result.reason, message: result.message },
    );
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    setState({ kind: "idle" });
  }, []);

  return { state, elapsedMs, run, reset };
}
