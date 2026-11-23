"use client";

import { Check, Sparkles, WandSparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RUBRIC_BY_ID } from "@/lib/domain/rubric";
import type { Persona } from "@/lib/domain/trainer";

import { DIFFICULTY_TONE, HiddenInfoPanel, PersonaHeading } from "./persona-card";

export type LostCallOption = { id: string; label: string; summary: string; draft: Persona };

/**
 * "Generar escenario desde llamada perdida" (simulated): pick a lost call, the
 * evaluator turns it into a persona draft — the customer's real objections
 * become the hidden ones, the call's weakest criteria become the focus.
 */
export function ScenarioGenerator({ options, initialCallId }: { options: readonly LostCallOption[]; initialCallId?: string }) {
  const initial = options.find((option) => option.id === initialCallId)?.id ?? options[0]?.id ?? "";
  const [selected, setSelected] = useState(initial);
  const [generatedFor, setGeneratedFor] = useState<string | null>(initialCallId !== undefined && initial === initialCallId ? initial : null);
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());

  const option = options.find((item) => item.id === selected);
  const draft = generatedFor === selected ? option?.draft : undefined;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-xl max-[1100px]:grid-cols-1">
      <div className="flex flex-col gap-md">
        <label className="flex flex-col gap-2xs">
          <span className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Llamada perdida</span>
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="h-(--control-md) rounded-panel border border-line-strong bg-white px-md text-label"
          >
            {options.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {option === undefined ? null : <p className="text-meta text-ink-muted">{option.summary}</p>}
        <div className="flex flex-wrap items-center gap-sm">
          <Button icon={<WandSparkles aria-hidden="true" className="size-4" />} onClick={() => setGeneratedFor(selected)}>
            Generar escenario
          </Button>
          {option === undefined ? null : <Link href={`/llamadas/${option.id}`} className="text-meta">Ver llamada {option.id}</Link>}
        </div>
        <ol className="m-0 flex flex-col gap-3xs pl-lg text-meta text-ink-muted">
          <li>Se toman las objeciones reales del cliente como información oculta.</li>
          <li>Los dos criterios más bajos de la rúbrica pasan a ser el foco.</li>
          <li>La siguiente mejor acción define la condición para aceptar.</li>
        </ol>
      </div>

      <div aria-live="polite">
        {draft === undefined ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-xs rounded-card border border-dashed border-line-strong bg-white/40 p-2xl text-center text-meta text-ink-muted">
            <Sparkles aria-hidden="true" className="size-6 text-win-orange-deep" />
            Elige una llamada perdida y genera el borrador de persona.
          </div>
        ) : (
          <article className="flex flex-col gap-md rounded-card bg-white p-2xl shadow-tile">
            <div className="flex items-start justify-between gap-sm">
              <PersonaHeading persona={draft} />
              <div className="flex flex-col items-end gap-2xs">
                <Badge tone="info">Borrador</Badge>
                <Badge tone={DIFFICULTY_TONE[draft.difficulty]}>{draft.difficulty}</Badge>
              </div>
            </div>
            <p className="text-meta">
              <span className="text-micro text-ink-muted">Contexto público · </span>
              {draft.publicContext}
            </p>
            <p className="text-meta">
              <span className="text-micro text-ink-muted">Primera frase · </span>“{draft.openingLine}”
            </p>
            <div className="flex flex-wrap items-center gap-2xs">
              <span className="text-micro text-ink-muted">Entrena:</span>
              {draft.focusCriteria.map((criterionId) => (
                <Badge key={criterionId} tone="neutral">
                  {RUBRIC_BY_ID[criterionId].shortLabel}
                </Badge>
              ))}
            </div>
            <div className="rounded-panel bg-tint-neutral-bg p-md">
              <p className="pb-xs text-micro font-medium uppercase tracking-eyebrow text-ink-muted">
                Información oculta (visible solo para el supervisor)
              </p>
              <HiddenInfoPanel persona={draft} revealed />
            </div>
            <div className="flex flex-wrap items-center gap-sm">
              {saved.has(draft.id) ? (
                <span className="inline-flex items-center gap-xs text-meta text-tint-ready-ink">
                  <Check aria-hidden="true" className="size-4" /> Guardado en la biblioteca (simulado)
                </span>
              ) : (
                <Button variant="dark" onClick={() => setSaved((previous) => new Set(previous).add(draft.id))}>
                  Guardar en la biblioteca
                </Button>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
