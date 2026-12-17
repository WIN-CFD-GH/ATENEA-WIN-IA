"use client";

import { LoaderCircle, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ATC_COACH_STAGE_LABELS,
  ATC_HOSTILITY_LABELS,
  type AtcCoachResponse,
} from "@/lib/coach/atc-types";
import { ATC_RUBRIC_BY_ID } from "@/lib/domain/atc-rubric";

export function AtcCoachPanel({
  enabled,
  onToggle,
  loading,
  error,
  tip,
  disabled,
}: {
  enabled: boolean;
  onToggle: (on: boolean) => void;
  loading: boolean;
  error: string | null;
  tip: AtcCoachResponse | null;
  disabled?: boolean;
}) {
  const hostilityIdx =
    tip?.signals.hostility !== null && tip?.signals.hostility !== undefined
      ? Math.min(4, Math.max(0, Math.round(tip.signals.hostility)))
      : null;

  return (
    <Card
      eyebrow="Modo coaching ATC"
      title="Guía en vivo según protocolo"
      action={
        <label className="inline-flex cursor-pointer items-center gap-xs text-meta">
          <input
            type="checkbox"
            checked={enabled}
            disabled={disabled}
            onChange={(e) => onToggle(e.target.checked)}
            className="size-4 accent-orange"
          />
          <span>{enabled ? "Activo" : "Apagado"}</span>
        </label>
      }
    >
      {!enabled ? (
        <p className="text-meta text-ink-muted">
          Activa el Modo coaching para recibir tarjetas del protocolo ATC y frases sugeridas después de cada turno del cliente.
        </p>
      ) : error !== null ? (
        <p className="text-meta text-ink-muted">{error}</p>
      ) : loading && tip === null ? (
        <div className="flex items-center gap-xs text-meta text-ink-muted">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          <span>Analizando protocolo ATC…</span>
        </div>
      ) : tip === null ? (
        <p className="text-meta text-ink-muted">
          Esperando el primer intercambio para sugerir el siguiente paso del protocolo.
        </p>
      ) : (
        <div className="flex flex-col gap-sm">
          <div className="flex flex-wrap items-center gap-xs">
            {tip.signals.stage !== null ? (
              <Badge tone="info">{ATC_COACH_STAGE_LABELS[tip.signals.stage]}</Badge>
            ) : null}
            {hostilityIdx !== null ? (
              <Badge tone={hostilityIdx >= 3 ? "failed" : hostilityIdx >= 2 ? "orange" : "neutral"}>
                {ATC_HOSTILITY_LABELS[hostilityIdx]}
              </Badge>
            ) : null}
            <Badge tone="neutral">{ATC_RUBRIC_BY_ID[tip.primary.criterionId].shortLabel}</Badge>
            <Badge tone="info" title={tip.aiNotice ?? tip.model}>
              {tip.source === "rules" ? "Reglas ATC" : "IA + Reglas"}
            </Badge>
            {loading ? <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin text-ink-muted" /> : null}
          </div>

          {tip.aiNotice ? (
            <p className="text-micro text-ink-muted">{tip.aiNotice}</p>
          ) : null}

          <div className="rounded-md border border-border bg-surface-subtle p-sm">
            <div className="flex items-center gap-2xs font-medium text-ink">
              <Sparkles aria-hidden="true" className="size-4 text-orange-text" />
              <span>{tip.primary.title}</span>
            </div>
            <p className="mt-2xs text-meta text-ink-muted">{tip.primary.tip}</p>
            <p className="mt-xs rounded bg-surface px-xs py-2xs text-body text-ink">
              “{tip.primary.suggestedLine}”
            </p>
          </div>

          {tip.secondary !== undefined ? (
            <div className="rounded-md border border-border px-sm py-xs text-meta">
              <span className="font-medium text-ink">{tip.secondary.title}: </span>
              <span className="text-ink-muted">{tip.secondary.tip}</span>
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}
