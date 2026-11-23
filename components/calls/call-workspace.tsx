"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { GLASS } from "@/components/ui/card";
import { TURN_TAG_META, type Speaker, type Turn } from "@/lib/domain/calls";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

const SPEAKER_LABELS: Record<Speaker, string> = { advisor: "Asesor", customer: "Cliente" };
const BARS = 96;
/** Simulated playback speed: one second of call per 1/4 s of wall clock. */
const SPEED = 4;
const TICK_MS = 250;

/** A deterministic waveform: same call, same shape, server and client alike. */
function waveform(seed: number): number[] {
  return Array.from({ length: BARS }, (_, index) => {
    const value = Math.abs(Math.sin(index * 0.71 + seed) * 0.6 + Math.sin(index * 0.23 + seed * 2) * 0.4);
    return Math.round((0.18 + value * 0.82) * 100) / 100;
  });
}

function activeTurnIndex(turns: readonly Turn[], time: number): number {
  let active = 0;
  turns.forEach((turn, index) => {
    if (turn.at <= time) active = index;
  });
  return active;
}

export type CallWorkspaceProps = {
  callId: string;
  durationSec: number;
  turns: readonly Turn[];
  transcriptKind: "full" | "excerpt";
};

/**
 * The fake player and the diarized transcript, sharing one clock. There is no
 * audio: "play" advances the clock, the waveform fills, and the current turn is
 * highlighted. Clicking a turn or the waveform seeks.
 */
export function CallWorkspace({ callId, durationSec, turns, transcriptKind }: CallWorkspaceProps) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const seed = Number(callId.replace(/\D/g, "")) % 97;
  const bars = waveform(seed);
  const active = activeTurnIndex(turns, time);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTime((current) => {
        const next = current + (SPEED * TICK_MS) / 1000;
        if (next >= durationSec) {
          setPlaying(false);
          return durationSec;
        }
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [playing, durationSec]);

  useEffect(() => {
    if (!playing) return;
    const item = listRef.current?.querySelector<HTMLElement>(`[data-turn="${active}"]`);
    item?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active, playing]);

  const progress = durationSec === 0 ? 0 : time / durationSec;

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-col gap-sm rounded-card bg-glass-dark p-lg text-ink-on-dark shadow-surface [backdrop-filter:var(--glass-blur-surface)]">
        <div className="flex items-center gap-md">
          <button
            type="button"
            onClick={() => {
              if (time >= durationSec) setTime(0);
              setPlaying((value) => !value);
            }}
            aria-label={playing ? "Pausar" : "Reproducir"}
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-win-orange text-white hover:bg-win-orange-deep"
          >
            {playing ? <Pause aria-hidden="true" className="size-5" /> : <Play aria-hidden="true" className="ml-0.5 size-5" />}
          </button>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Posición en la llamada"
            aria-valuemin={0}
            aria-valuemax={durationSec}
            aria-valuenow={Math.round(time)}
            aria-valuetext={formatClock(time)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") setTime((t) => Math.min(durationSec, t + 5));
              if (event.key === "ArrowLeft") setTime((t) => Math.max(0, t - 5));
            }}
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setTime(((event.clientX - rect.left) / rect.width) * durationSec);
            }}
            className="relative flex h-12 min-w-0 flex-1 cursor-pointer items-center gap-[2px]"
          >
            {bars.map((height, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="block flex-1 rounded-pill transition-colors duration-(--motion-fast)"
                style={{
                  height: `${height * 100}%`,
                  background: index / BARS <= progress ? "var(--win-orange)" : "rgba(255,255,255,0.28)",
                }}
              />
            ))}
            {turns
              .filter((turn) => (turn.tags ?? []).length > 0)
              .map((turn) => (
                <span
                  key={`m-${turn.at}`}
                  aria-hidden="true"
                  title={(turn.tags ?? []).map((tag) => TURN_TAG_META[tag].label).join(", ")}
                  className="absolute -bottom-1.5 size-1.5 -translate-x-1/2 rounded-pill bg-win-yellow"
                  style={{ left: `${(turn.at / durationSec) * 100}%` }}
                />
              ))}
          </div>
          <span className="w-[92px] shrink-0 text-right text-meta tabular-nums text-ink-on-dark-muted">
            {formatClock(time)} / {formatClock(durationSec)}
          </span>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setTime(0);
            }}
            aria-label="Volver al inicio"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-on-dark-muted hover:bg-white/10 hover:text-white"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
          </button>
        </div>
        <p className="text-micro text-ink-on-dark-muted">
          Reproductor simulado: no hay audio en la demo. Los puntos amarillos marcan momentos etiquetados por la IA.
        </p>
      </div>

      <section aria-label="Transcripción" className={cn(GLASS, "flex flex-col")}>
        <header className="flex flex-wrap items-center justify-between gap-sm px-2xl pt-xl pb-md">
          <div className="flex flex-col gap-3xs">
            <p className="text-micro font-medium uppercase tracking-eyebrow text-win-orange-deep">Transcripción diarizada</p>
            <h2 className="text-h3">{transcriptKind === "full" ? "Llamada completa" : "Momentos clave"}</h2>
          </div>
          <div className="flex items-center gap-sm text-micro text-ink-muted">
            <span className="inline-flex items-center gap-2xs">
              <span aria-hidden="true" className="size-2.5 rounded-pill bg-win-orange" /> Asesor
            </span>
            <span className="inline-flex items-center gap-2xs">
              <span aria-hidden="true" className="size-2.5 rounded-pill bg-viz-1" /> Cliente
            </span>
          </div>
        </header>
        <ol ref={listRef} className="m-0 flex max-h-[640px] list-none flex-col gap-xs overflow-y-auto px-2xl pb-2xl">
          {turns.map((turn, index) => {
            const isAdvisor = turn.speaker === "advisor";
            const isActive = index === active && (playing || time > 0);
            return (
              <li key={`${turn.at}-${index}`} data-turn={index} className={cn("flex", isAdvisor ? "justify-start" : "justify-end")}>
                <button
                  type="button"
                  onClick={() => setTime(turn.at)}
                  className={cn(
                    "flex max-w-[82%] cursor-pointer flex-col gap-3xs rounded-card px-md py-sm text-left text-label shadow-tile transition-[box-shadow,background-color] duration-(--motion-fast)",
                    isAdvisor ? "rounded-tl-chip bg-white" : "rounded-tr-chip bg-tile-voice",
                    isActive && "ring-2 ring-win-orange",
                  )}
                >
                  <span className="flex flex-wrap items-center gap-2xs text-micro text-ink-muted">
                    <span className={cn("font-medium", isAdvisor ? "text-win-orange-deep" : "text-viz-1")}>
                      {SPEAKER_LABELS[turn.speaker]}
                    </span>
                    <span className="tabular-nums">{formatClock(turn.at)}</span>
                    {(turn.tags ?? []).map((tag) => (
                      <Badge key={tag} tone={TURN_TAG_META[tag].tone}>
                        {TURN_TAG_META[tag].label}
                      </Badge>
                    ))}
                  </span>
                  <span>{turn.text}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
