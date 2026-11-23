import { FileText, Lock, Mic, Quote, Sparkles } from "lucide-react";
import Link from "next/link";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { GLASS } from "@/components/ui/card";
import { RUBRIC_BY_ID } from "@/lib/domain/rubric";
import type { Difficulty, Persona } from "@/lib/domain/trainer";
import { formatSoles } from "@/lib/format";
import { cn } from "@/lib/utils";

export const DIFFICULTY_TONE: Record<Difficulty, BadgeTone> = {
  Básica: "ready",
  Intermedia: "note",
  Avanzada: "failed",
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter((part) => /^\p{L}/u.test(part))
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

/** The persona's face: avatar, name, archetype and difficulty. */
export function PersonaHeading({ persona }: { persona: Persona }) {
  return (
    <div className="flex items-start gap-md">
      <span
        aria-hidden="true"
        className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill bg-win-black font-display text-body text-white"
      >
        {initials(persona.name)}
      </span>
      <div className="flex min-w-0 flex-col gap-3xs">
        <span className="text-micro font-medium uppercase tracking-eyebrow text-win-orange-deep">{persona.archetype}</span>
        <span className="text-body-lg font-medium leading-tight">
          {persona.name}, {persona.age}
        </span>
        <span className="text-micro text-ink-muted">{persona.district}</span>
      </div>
    </div>
  );
}

/**
 * Hidden information, as the advisor sees it before practising: present but
 * locked. `revealed` shows it, as the report does after the session.
 */
export function HiddenInfoPanel({ persona, revealed = false }: { persona: Persona; revealed?: boolean }) {
  const { hidden } = persona;
  if (!revealed) {
    return (
      <div className="relative overflow-hidden rounded-panel border border-dashed border-line-strong bg-tint-neutral-bg px-md py-sm">
        <div aria-hidden="true" className="flex flex-col gap-2xs blur-[3px] select-none">
          <span className="h-2.5 w-3/4 rounded-pill bg-ink-faint/60" />
          <span className="h-2.5 w-1/2 rounded-pill bg-ink-faint/60" />
          <span className="h-2.5 w-2/3 rounded-pill bg-ink-faint/60" />
        </div>
        <p className="absolute inset-0 flex items-center justify-center gap-2xs text-meta font-medium text-ink-muted">
          <Lock aria-hidden="true" className="size-4" />
          Información oculta: se revela después de practicar
        </p>
      </div>
    );
  }
  return (
    <dl className="m-0 grid grid-cols-2 gap-md text-meta max-[560px]:grid-cols-1">
      <div className="flex flex-col gap-3xs">
        <dt className="text-micro text-ink-muted">Presupuesto máximo</dt>
        <dd className="m-0 font-medium">{formatSoles(hidden.budget)} al mes</dd>
      </div>
      <div className="flex flex-col gap-3xs">
        <dt className="text-micro text-ink-muted">Proveedor actual</dt>
        <dd className="m-0 font-medium">
          {hidden.currentProvider} · {hidden.currentPlan}
        </dd>
      </div>
      <div className="col-span-2 flex flex-col gap-3xs max-[560px]:col-span-1">
        <dt className="text-micro text-ink-muted">Objeciones que iba a plantear</dt>
        <dd className="m-0">
          <ol className="m-0 flex flex-col gap-3xs pl-lg">
            {hidden.objections.map((objection) => (
              <li key={objection}>{objection}</li>
            ))}
          </ol>
        </dd>
      </div>
      <div className="col-span-2 flex flex-col gap-3xs max-[560px]:col-span-1">
        <dt className="text-micro text-ink-muted">Condición para aceptar</dt>
        <dd className="m-0 rounded-panel bg-tint-ready-bg px-md py-xs text-tint-ready-ink">{hidden.acceptanceCondition}</dd>
      </div>
    </dl>
  );
}

/** Presentational: one persona of the library, ready to practise. */
export function PersonaCard({ persona, lastReportId }: { persona: Persona; lastReportId?: string }) {
  return (
    <article className={cn(GLASS, "flex flex-col gap-md p-2xl")}>
      <div className="flex items-start justify-between gap-sm">
        <PersonaHeading persona={persona} />
        <Badge tone={DIFFICULTY_TONE[persona.difficulty]}>{persona.difficulty}</Badge>
      </div>

      {persona.sourceCallId === undefined ? null : (
        <Badge tone="info" icon={<Sparkles aria-hidden="true" className="size-3" />} className="self-start">
          Generado desde la llamada perdida{" "}
          <Link href={`/llamadas/${persona.sourceCallId}`} className="text-tint-info-ink underline">
            {persona.sourceCallId}
          </Link>
        </Badge>
      )}

      <dl className="m-0 flex flex-col gap-xs text-meta">
        <div>
          <dt className="text-micro text-ink-muted">Actitud</dt>
          <dd className="m-0">{persona.attitude}</dd>
        </div>
        <div>
          <dt className="text-micro text-ink-muted">Contexto público</dt>
          <dd className="m-0">{persona.publicContext}</dd>
        </div>
      </dl>

      <p className="flex gap-xs rounded-panel bg-tile-voice px-md py-sm text-meta">
        <Quote aria-hidden="true" className="mt-[2px] size-3.5 shrink-0 text-tint-note-ink" />
        <span>“{persona.openingLine}”</span>
      </p>

      <div className="flex flex-wrap items-center gap-2xs">
        <span className="text-micro text-ink-muted">Entrena:</span>
        {persona.focusCriteria.map((criterionId) => (
          <Badge key={criterionId} tone="neutral">
            {RUBRIC_BY_ID[criterionId].shortLabel}
          </Badge>
        ))}
      </div>

      <HiddenInfoPanel persona={persona} />

      <div className="mt-auto flex flex-wrap items-center gap-sm pt-xs">
        <ButtonLink href={`/entrenador/sesion/${persona.id}`} icon={<Mic aria-hidden="true" className="size-4" />}>
          Practicar por voz
        </ButtonLink>
        {lastReportId === undefined ? null : (
          <ButtonLink href={`/entrenador/reportes/${lastReportId}`} variant="ghost" icon={<FileText aria-hidden="true" className="size-4" />}>
            Último reporte
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
