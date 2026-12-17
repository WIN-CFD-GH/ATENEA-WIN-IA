"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { requestCoachTip } from "@/lib/coach/client";
import type { CoachMode, CoachResponse, CoachTurn } from "@/lib/coach/types";

// ------------------------------------------------------------ coaching mode

const MODE_KEY = "gw-g4.coaching-mode";
const modeListeners = new Set<() => void>();
/** In-memory value, used when storage is unavailable (private mode, blocked site data). */
let modeOverride: boolean | null = null;

function readMode(): boolean {
  if (modeOverride !== null) return modeOverride;
  try {
    return window.localStorage.getItem(MODE_KEY) !== "off";
  } catch {
    return true;
  }
}

function subscribeMode(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== MODE_KEY) return;
    modeOverride = null;
    listener();
  };
  modeListeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    modeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeMode(on: boolean): void {
  modeOverride = on;
  try {
    window.localStorage.setItem(MODE_KEY, on ? "on" : "off");
  } catch {
    // Storage blocked: the in-memory value still applies for this page.
  }
  for (const listener of modeListeners) listener();
}

/** "Modo coaching": on by default, remembered per browser. */
export function useCoachingMode(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribeMode, readMode, () => true);
  return [on, writeMode];
}

// ------------------------------------------------------------ live tips

/** Waits for the transcript to settle (corrections of the same message) before asking. */
const DEBOUNCE_MS = 300;

export type LiveCoachStatus = "idle" | "loading" | "ready" | "error" | "unavailable";

export type LiveCoachState = {
  status: LiveCoachStatus;
  tip: CoachResponse | null;
  /** Browser round trip of the last tip, for the badge tooltip. */
  roundTripMs: number | null;
};

export type CoachingSummary = { used: boolean; tipsShown: number };

const INITIAL: LiveCoachState = { status: "idle", tip: null, roundTripMs: null };

/**
 * Container logic for live coaching. Call `onProspectTurn` after every
 * prospect message: it debounces, aborts the request in flight, and drops any
 * response that is not the newest. It never throws and never blocks the call.
 */
export function useLiveCoach({
  personaId,
  scenarioId,
  academy,
  mode,
  enabled,
  getTurns,
}: {
  personaId: string;
  scenarioId?: string;
  academy?: string;
  mode?: CoachMode;
  /** Coaching mode on AND the call is live. */
  enabled: boolean;
  getTurns: () => readonly CoachTurn[];
}) {
  const [state, setState] = useState<LiveCoachState>(INITIAL);
  const enabledRef = useRef(enabled);
  const timerRef = useRef<number | undefined>(undefined);
  const controllerRef = useRef<AbortController | null>(null);
  const sequenceRef = useRef(0);
  const unavailableRef = useRef(false);
  const lastPrimaryRef = useRef<string | null>(null);
  const tipsShownRef = useRef(0);
  const usedRef = useRef(false);

  const cancel = useCallback(() => {
    window.clearTimeout(timerRef.current);
    controllerRef.current?.abort();
    controllerRef.current = null;
    sequenceRef.current += 1;
  }, []);

  useEffect(() => {
    enabledRef.current = enabled;
    if (enabled) usedRef.current = true;
    else cancel();
  }, [enabled, cancel]);

  useEffect(() => cancel, [cancel]);

  const run = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const sequence = ++sequenceRef.current;
    setState((current) => ({ ...current, status: "loading" }));

    const result = await requestCoachTip(personaId, getTurns(), controller.signal, { scenarioId, academy, mode });
    if (sequence !== sequenceRef.current || !enabledRef.current) return;
    controllerRef.current = null;
    if (result.ok) {
      if (result.tip.primary.id !== lastPrimaryRef.current) {
        lastPrimaryRef.current = result.tip.primary.id;
        tipsShownRef.current += 1;
      }
      setState({ status: "ready", tip: result.tip, roundTripMs: result.roundTripMs });
      return;
    }
    if (result.reason === "aborted") return;
    if (result.reason === "unavailable") unavailableRef.current = true;
    setState((current) => ({ ...current, status: result.reason === "unavailable" ? "unavailable" : "error" }));
  }, [academy, getTurns, mode, personaId, scenarioId]);

  const onProspectTurn = useCallback(() => {
    if (!enabledRef.current || unavailableRef.current) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => void run(), DEBOUNCE_MS);
  }, [run]);

  /** Stops any pending tip (coaching switched off or the call ended); the last tip stays visible. */
  const stop = useCallback(() => {
    cancel();
    setState((current) => (current.status === "loading" ? { ...current, status: current.tip === null ? "idle" : "ready" } : current));
  }, [cancel]);

  /** Fresh state for a new call. */
  const reset = useCallback(() => {
    cancel();
    unavailableRef.current = false;
    lastPrimaryRef.current = null;
    tipsShownRef.current = 0;
    usedRef.current = enabledRef.current;
    setState(INITIAL);
  }, [cancel]);

  /** Whether coaching was on at any point of the call, and how many distinct tips were shown. */
  const summary = useCallback((): CoachingSummary => ({ used: usedRef.current, tipsShown: tipsShownRef.current }), []);

  return { state, onProspectTurn, stop, reset, summary };
}
