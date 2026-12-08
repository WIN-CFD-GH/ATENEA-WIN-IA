"use client";

import { ArrowRight, Award, CheckCircle2, GraduationCap, ShieldCheck, XCircle } from "lucide-react";
import { useCallback, useSyncExternalStore } from "react";

import { useRole, type ExamAssignmentItem } from "@/components/auth/role-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { AcademyId } from "@/lib/auth/academies";
import type { PracticeMode } from "@/lib/domain/learning-paths";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "atenea.practiceMode";
const MODE_EVENT = "atenea:practice-mode-change";

function subscribeMode(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(MODE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(MODE_EVENT, callback);
  };
}

function getModeSnapshot(): PracticeMode {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("modo");
    if (fromQuery === "examen") return "exam";
    if (fromQuery === "entrenamiento") return "training";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "exam" || saved === "training") return saved;
  } catch {
    // Ignore storage/URL errors.
  }
  return "training";
}

function getServerModeSnapshot(): PracticeMode {
  return "training";
}

export function usePracticeMode(): [PracticeMode, (mode: PracticeMode) => void] {
  const mode = useSyncExternalStore(
    subscribeMode,
    getModeSnapshot,
    getServerModeSnapshot,
  );

  const setMode = useCallback((nextMode: PracticeMode) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage errors.
    }
    window.dispatchEvent(new Event(MODE_EVENT));
  }, []);

  return [mode, setMode];
}

function buildExamHref(exam: ExamAssignmentItem): string {
  if (exam.academy === "atc") {
    const slug = exam.scenario_id ?? "facturacion";
    return `/entrenador-atc/sesion/${slug}?modo=examen`;
  }
  const slug = exam.persona_id ?? exam.scenario_id ?? "per-precio";
  return `/entrenador/sesion/${slug}?modo=examen`;
}

/**
 * Selector entre Modo Entrenamiento (coaching y ayudas) y Modo Examen
 * (evaluación oficial certificable sin ayudas).
 * Para asesores, el Modo Examen solo se habilita cuando existe una evaluación asignada.
 */
export function PracticeModeSelector({
  compact = false,
  academy,
}: {
  compact?: boolean;
  academy?: AcademyId;
}) {
  const [mode, setMode] = usePracticeMode();
  const { role, academiaPrincipal, examAssignments } = useRole();

  const targetAcademy = academy ?? academiaPrincipal;
  const activeExams = examAssignments.filter(
    (exam) =>
      exam.academy === targetAcademy &&
      (exam.status === "pending" || exam.status === "in_progress"),
  );
  const isAdvisor = role === "asesor";
  const canUseExamMode = !isAdvisor || activeExams.length > 0;
  const effectiveMode: PracticeMode = canUseExamMode ? mode : "training";

  return (
    <div className="rounded-card border border-line bg-white p-lg shadow-surface">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col gap-3xs">
          <span className="text-eyebrow uppercase tracking-wider text-win-orange font-medium">
            Modalidad de simulación
          </span>
          <h3 className="text-h3 text-ink">
            {effectiveMode === "training" ? "Modo Entrenamiento" : "Modo Examen"}
          </h3>
        </div>

        <div
          role="group"
          aria-label="Seleccionar modalidad de simulación"
          className="inline-flex items-center gap-3xs rounded-pill border border-line bg-tint-neutral-bg p-3xs"
        >
          <button
            type="button"
            aria-pressed={effectiveMode === "training"}
            onClick={() => setMode("training")}
            className={cn(
              "inline-flex items-center gap-2xs rounded-pill px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
              effectiveMode === "training"
                ? "bg-win-orange text-white shadow-xs"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <GraduationCap aria-hidden="true" className="size-4" />
            <span>Modo Entrenamiento</span>
          </button>
          {canUseExamMode ? (
            <button
              type="button"
              aria-pressed={effectiveMode === "exam"}
              onClick={() => setMode("exam")}
              className={cn(
                "inline-flex items-center gap-2xs rounded-pill px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
                effectiveMode === "exam"
                  ? "bg-win-black text-white shadow-xs"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <Award aria-hidden="true" className="size-4" />
              <span>Modo Examen</span>
            </button>
          ) : null}
        </div>
      </div>

      {compact ? null : effectiveMode === "training" ? (
        <div className="mt-md flex flex-wrap items-center gap-md text-meta text-ink-muted">
          <span className="inline-flex items-center gap-3xs text-tint-ready-ink font-medium">
            <CheckCircle2 aria-hidden="true" className="size-4" /> Coaching habilitado
          </span>
          <span className="inline-flex items-center gap-3xs text-tint-ready-ink font-medium">
            <CheckCircle2 aria-hidden="true" className="size-4" /> Indicaciones visibles
          </span>
          <span className="inline-flex items-center gap-3xs text-tint-ready-ink font-medium">
            <CheckCircle2 aria-hidden="true" className="size-4" /> Ayudas contextuales
          </span>
          <span className="inline-flex items-center gap-3xs text-tint-ready-ink font-medium">
            <CheckCircle2 aria-hidden="true" className="size-4" /> Retroalimentación inmediata
          </span>
        </div>
      ) : (
        <div className="mt-md flex flex-wrap items-center gap-md text-meta text-ink-muted">
          <span className="inline-flex items-center gap-3xs text-tint-failed-ink font-medium">
            <XCircle aria-hidden="true" className="size-4" /> Sin coaching
          </span>
          <span className="inline-flex items-center gap-3xs text-tint-failed-ink font-medium">
            <XCircle aria-hidden="true" className="size-4" /> Sin ayudas ni recomendaciones
          </span>
          <Badge tone="orange" icon={<ShieldCheck aria-hidden="true" className="size-3.5" />}>
            Evaluación oficial · Nota final certificable
          </Badge>
        </div>
      )}

      {isAdvisor ? (
        activeExams.length === 0 ? (
          <Notice tone="info" className="mt-md">
            <p className="font-medium">No tienes evaluaciones activadas actualmente.</p>
            <p>Consulta con tu supervisor o administrador para recibir una evaluación.</p>
          </Notice>
        ) : (
          <div className="mt-md flex flex-col gap-sm">
            {activeExams.map((exam) => (
              <Notice key={exam.id} tone="insight">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <p className="font-medium">Evaluación pendiente: {exam.title}</p>
                  <ButtonLink
                    href={buildExamHref(exam)}
                    size="sm"
                    icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                  >
                    Iniciar evaluación
                  </ButtonLink>
                </div>
              </Notice>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
