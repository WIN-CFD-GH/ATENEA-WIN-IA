"use client";

import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import { useState } from "react";

import { useRole } from "@/components/auth/role-context";
import {
  PracticeModeSelector,
  usePracticeMode,
} from "@/components/trainer/practice-mode-selector";
import { ButtonLink } from "@/components/ui/button";
import type { AcademyId } from "@/lib/auth/academies";
import { cn } from "@/lib/utils";

export type DifficultyLevel = 1 | 2 | 3;

export type SimulationScenarioItem = {
  id: string;
  indexLabel: string;
  title: string;
  subtitle?: string;
  difficulty: DifficultyLevel;
  description: string;
  objective: string;
  href: string;
};

type ScenarioSelectorProps = {
  academy?: AcademyId;
  eyebrow?: string;
  title?: string;
  description?: string;
  showHeader?: boolean;
  scenarios: readonly SimulationScenarioItem[];
  ctaLabel?: string;
};

function DifficultyDots({ level }: { level: DifficultyLevel }) {
  return (
    <span
      className="inline-flex items-center gap-2xs text-meta text-ink-muted"
      aria-label={`Dificultad ${level} de 3`}
    >
      <span>Dificultad</span>
      <span className="inline-flex items-center gap-3xs" aria-hidden="true">
        {[1, 2, 3].map((dot) => (
          <span
            key={dot}
            className={cn(
              "size-2.5 rounded-full transition-colors",
              dot <= level ? "bg-win-yellow" : "bg-line",
            )}
          />
        ))}
      </span>
    </span>
  );
}

/**
 * Selector visual de escenarios de simulación reutilizable para Comercial, ATC
 * y futuras academias (Fidelizaciones, Reclamos, Atención Tecnológica).
 */
export function ScenarioSelector({
  academy,
  eyebrow = "Entrenamiento interactivo",
  title = "Selecciona tu escenario de simulación",
  description = "Elige el escenario que deseas practicar para comenzar la simulación.",
  showHeader = true,
  scenarios,
  ctaLabel = "Iniciar simulación",
}: ScenarioSelectorProps) {
  const { role, academiaPrincipal, examAssignments } = useRole();
  const [mode] = usePracticeMode();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const targetAcademy = academy ?? academiaPrincipal;
  const activeExams = examAssignments.filter(
    (exam) =>
      exam.academy === targetAcademy &&
      (exam.status === "pending" || exam.status === "in_progress"),
  );
  const isAdvisor = role === "asesor";
  const canUseExamMode = !isAdvisor || activeExams.length > 0;
  const effectiveMode = canUseExamMode ? mode : "training";

  const visibleScenarios =
    isAdvisor && !canUseExamMode
      ? scenarios.filter((scenario) => !scenario.href.includes("modo=examen"))
      : scenarios;

  const resolveHref = (href: string) => {
    if (effectiveMode !== "exam" || href.includes("modo=")) return href;
    return href.includes("?") ? `${href}&modo=examen` : `${href}?modo=examen`;
  };

  return (
    <section aria-label={showHeader ? undefined : "Escenarios de simulación"} aria-labelledby={showHeader ? "scenario-selector-title" : undefined} className="flex flex-col gap-lg">
      {showHeader ? (
        <div className="flex flex-col gap-2xs">
          <span className="inline-flex items-center gap-2xs text-eyebrow uppercase tracking-wider text-win-orange-deep font-medium">
            <Sparkles aria-hidden="true" className="size-3.5" />
            {eyebrow}
          </span>
          <h2 id="scenario-selector-title" className="text-h2 text-ink">
            {title}
          </h2>
          <p className="max-w-[68ch] text-body text-ink-muted">{description}</p>
        </div>
      ) : null}

      <PracticeModeSelector academy={academy} />

      <div className="grid grid-cols-3 items-start gap-md max-[1280px]:grid-cols-2 max-[800px]:grid-cols-1">
        {visibleScenarios.map((scenario) => {
          const isOpen = expandedId === scenario.id;
          return (
            <article
              key={scenario.id}
              className={cn(
                "overflow-hidden rounded-card border bg-white shadow-surface transition-all",
                isOpen ? "border-win-orange shadow-md" : "border-line hover:border-win-orange/50 hover:shadow-md",
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedId(isOpen ? null : scenario.id)}
                className="flex w-full cursor-pointer flex-col gap-sm p-lg text-left"
              >
                <div className="flex w-full items-center justify-between gap-sm">
                  <DifficultyDots level={scenario.difficulty} />
                  <span className="inline-flex items-center gap-2xs text-micro font-medium uppercase tracking-wider text-ink-muted">
                    {scenario.indexLabel}
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "size-4 text-ink-muted transition-transform",
                        isOpen && "rotate-180 text-win-orange",
                      )}
                    />
                  </span>
                </div>

                <h3 className="text-h3 text-ink">{scenario.title}</h3>
              </button>

              {isOpen ? (
                <div className="flex flex-col gap-md border-t border-line px-lg pb-lg pt-md">
                  {scenario.subtitle ? (
                    <p className="text-meta font-medium text-ink">
                      <strong className="font-semibold text-ink">Cliente: </strong>
                      {scenario.subtitle}
                    </p>
                  ) : null}

                  <p className="text-body text-ink-muted">
                    <strong className="font-medium text-ink">Descripción: </strong>
                    {scenario.description}
                  </p>

                  <div className="rounded-panel border border-tint-note-line bg-tint-note-bg p-md">
                    <p className="text-meta text-tint-note-ink">
                      <strong className="font-semibold">Objetivo: </strong>
                      {scenario.objective}
                    </p>
                  </div>

                  <div className="pt-2xs">
                    <ButtonLink
                      href={resolveHref(scenario.href)}
                      prefetch={false}
                      className="w-full justify-center"
                      icon={<ArrowRight aria-hidden="true" className="size-4" />}
                    >
                      {ctaLabel}
                    </ButtonLink>
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
