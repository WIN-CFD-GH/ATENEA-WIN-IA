"use client";

import { Award, CheckCircle2, GraduationCap, ShieldCheck, XCircle } from "lucide-react";
import { useCallback, useSyncExternalStore } from "react";

import { Badge } from "@/components/ui/badge";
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

/**
 * Selector entre Modo Entrenamiento (coaching y ayudas) y Modo Examen
 * (evaluación oficial certificable sin ayudas).
 */
export function PracticeModeSelector({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = usePracticeMode();

  return (
    <div className="rounded-card border border-line bg-white p-lg shadow-surface">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col gap-3xs">
          <span className="text-eyebrow uppercase tracking-wider text-win-orange font-medium">
            Modalidad de simulación
          </span>
          <h3 className="text-h3 text-ink">
            {mode === "training" ? "Modo Entrenamiento" : "Modo Examen"}
          </h3>
        </div>

        <div
          role="group"
          aria-label="Seleccionar modalidad de simulación"
          className="inline-flex items-center gap-3xs rounded-pill border border-line bg-tint-neutral-bg p-3xs"
        >
          <button
            type="button"
            aria-pressed={mode === "training"}
            onClick={() => setMode("training")}
            className={cn(
              "inline-flex items-center gap-2xs rounded-pill px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
              mode === "training"
                ? "bg-win-orange text-white shadow-xs"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <GraduationCap aria-hidden="true" className="size-4" />
            <span>Modo Entrenamiento</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === "exam"}
            onClick={() => setMode("exam")}
            className={cn(
              "inline-flex items-center gap-2xs rounded-pill px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
              mode === "exam"
                ? "bg-win-black text-white shadow-xs"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <Award aria-hidden="true" className="size-4" />
            <span>Modo Examen</span>
          </button>
        </div>
      </div>

      {compact ? null : mode === "training" ? (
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
    </div>
  );
}
