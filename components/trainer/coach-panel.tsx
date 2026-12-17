"use client";

import { Lightbulb, LoaderCircle, Sparkles, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import {
  COACH_INTEREST_LEVELS,
  COACH_INTEREST_MAX,
  COACH_OBJECTION_LABELS,
  COACH_STAGE_LABELS,
  type CoachCard,
  type CoachResponse,
} from "@/lib/coach/types";
import { RUBRIC_BY_ID } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";

import type { AdaptedLine } from "./use-adapted-line";
import type { LiveCoachState } from "./use-live-coach";

export type CoachPanelProps = {
  /** "Modo coaching". */
  enabled: boolean;
  onToggle: (on: boolean) => void;
  /** The call is live. */
  live: boolean;
  state: LiveCoachState;
  /** The primary card's line rewritten for this conversation, while or after it streams; `null` keeps the playbook line. */
  adaptedLine?: AdaptedLine | null;
};

/**
 * Presentational: the live coaching panel beside the transcript. Shows the
 * playbook card picked for the current moment (what to do + a line to say),
 * a secondary card, the detected objection and stage, the prospect's interest
 * and the classifier latency. Failures stay quiet; the call is never affected.
 */
export function CoachPanel({ enabled, onToggle, live, state, adaptedLine = null }: CoachPanelProps) {
  const { tip, status } = state;
  return (
    <Card
      tone="focal"
      eyebrow="Coaching en vivo"
      title="Qué hacer ahora"
      action={<CoachingSwitch on={enabled} onChange={onToggle} />}
    >
      {!enabled ? (
        <p className="text-meta text-ink-muted">
          El coaching está desactivado. Actívalo para ver qué hacer y qué decir después de cada respuesta del prospecto.
        </p>
      ) : status === "unavailable" ? (
        <p className="text-meta text-ink-muted">Coaching IA aún no configurado. La llamada sigue funcionando con normalidad.</p>
      ) : tip === null ? (
        <p className="flex items-center gap-xs text-meta text-ink-muted">
          {status === "loading" ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
          {status === "error"
            ? "Coaching no disponible por ahora; lo intentamos de nuevo en la siguiente respuesta."
            : live
              ? "La primera sugerencia aparece cuando el prospecto responda."
              : "Durante la llamada verás aquí qué hacer y qué decir después de cada respuesta del prospecto."}
        </p>
      ) : (
        <TipView tip={tip} status={status} roundTripMs={state.roundTripMs} adaptedLine={adaptedLine} />
      )}
    </Card>
  );
}

function TipView({
  tip,
  status,
  roundTripMs,
  adaptedLine,
}: {
  tip: CoachResponse;
  status: LiveCoachState["status"];
  roundTripMs: number | null;
  adaptedLine: AdaptedLine | null;
}) {
  const { signals } = tip;
  const interestIndex = signals.interest === null ? null : Math.round(signals.interest);
  return (
    <div className="flex flex-col gap-md" aria-live="polite">
      <div className="flex flex-wrap items-center gap-xs">
        {signals.objection === "ninguna" ? null : (
          <Badge tone="note" title={`Confianza ${Math.round(signals.objectionConfidence * 100)} %`}>
            Objeción: {COACH_OBJECTION_LABELS[signals.objection]}
          </Badge>
        )}
        {signals.stage === null ? null : <Badge tone="neutral">Etapa: {COACH_STAGE_LABELS[signals.stage]}</Badge>}
        <Badge
          tone="info"
          icon={<Zap aria-hidden="true" className="size-3" />}
          className="ml-auto"
          title={
            tip.aiNotice ??
            (roundTripMs === null ? tip.model : `Ida y vuelta desde el navegador: ${roundTripMs} ms · ${tip.model}`)
          }
        >
          {tip.source === "rules" ? "Reglas oficiales" : "IA + Reglas"} ·{" "}
          <span className="tabular-nums">{tip.latencyMs} ms</span>
        </Badge>
      </div>

      {tip.aiNotice ? (
        <p className="text-micro text-ink-muted">{tip.aiNotice}</p>
      ) : null}

      <PrimaryCard key={tip.primary.id} card={tip.primary} adaptedLine={adaptedLine} />

      {tip.secondary === undefined ? null : (
        <div key={tip.secondary.id} className="flex flex-col gap-3xs rounded-panel bg-white/60 px-md py-sm motion-safe:animate-[coach-in_220ms_ease-out]">
          <span className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">También</span>
          <span className="text-label font-medium">{tip.secondary.title}</span>
          <span className="text-micro text-ink-muted">{tip.secondary.tip}</span>
        </div>
      )}

      <div className="flex flex-col gap-2xs">
        <div className="flex items-baseline justify-between gap-sm text-micro text-ink-muted">
          <span>Interés del prospecto</span>
          <span className="font-medium text-ink">{interestIndex === null ? "—" : COACH_INTEREST_LEVELS[interestIndex]}</span>
        </div>
        <Meter
          value={signals.interest === null ? 0 : (signals.interest / COACH_INTEREST_MAX) * 100}
          color="var(--color-win-orange)"
          label="Interés del prospecto"
        />
      </div>

      <p className="flex min-h-4 items-center gap-2xs text-micro text-ink-muted">
        {status === "loading" ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-3 animate-spin" /> Actualizando con la última respuesta…
          </>
        ) : status === "error" ? (
          "Coaching no disponible por ahora; se muestra la última sugerencia."
        ) : null}
      </p>
    </div>
  );
}

function PrimaryCard({ card, adaptedLine }: { card: CoachCard; adaptedLine: AdaptedLine | null }) {
  const criterion = RUBRIC_BY_ID[card.rubricCriterionId];
  return (
    <div className="flex flex-col gap-sm rounded-panel bg-white px-lg py-md shadow-tile motion-safe:animate-[coach-in_220ms_ease-out]">
      <div className="flex items-start justify-between gap-sm">
        <p className="flex items-center gap-xs text-label font-medium">
          <Lightbulb aria-hidden="true" className="size-4 shrink-0 text-win-orange-deep" />
          {card.title}
        </p>
        <Badge tone="orange" className="shrink-0">
          {criterion.shortLabel}
        </Badge>
      </div>
      <p className="text-meta">{card.tip}</p>
      <div className="flex flex-col gap-3xs border-l-2 border-win-orange pl-md">
        <span className="flex flex-wrap items-center gap-xs text-micro text-ink-muted">
          Puedes decir:
          {adaptedLine === null ? null : (
            <span className="inline-flex items-center gap-3xs text-win-orange-deep" title={`Frase base del playbook: ${card.suggestedLine}`}>
              <Sparkles aria-hidden="true" className="size-3" /> Adaptada a la conversación
            </span>
          )}
        </span>
        {adaptedLine === null ? (
          <q className="text-label font-medium italic">{card.suggestedLine}</q>
        ) : (
          <q className="text-label font-medium italic">
            {adaptedLine.text}
            {adaptedLine.done ? null : <span aria-hidden="true" className="ml-[2px] inline-block w-[2px] animate-pulse bg-ink-muted">&nbsp;</span>}
          </q>
        )}
      </div>
    </div>
  );
}

function CoachingSwitch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="inline-flex cursor-pointer items-center gap-xs rounded-pill text-micro font-medium text-ink focus-visible:shadow-[var(--focus-ring)]"
    >
      Modo coaching
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-pill transition-colors duration-(--motion-fast)",
          on ? "bg-win-orange" : "bg-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute size-4 rounded-pill bg-white shadow-tile transition-transform duration-(--motion-fast)",
            on ? "translate-x-[18px]" : "translate-x-[2px]",
          )}
        />
      </span>
    </button>
  );
}
