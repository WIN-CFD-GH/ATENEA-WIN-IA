import { Ruler } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { scoreBand } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";

/** The project's differentiator, said wherever a rubric score is shown. */
export function SameRubricChip({ className }: { className?: string }) {
  return (
    <Badge tone="info" icon={<Ruler aria-hidden="true" className="size-3.5" />} className={className}>
      Misma rúbrica que llamadas reales
    </Badge>
  );
}

const BAND_TONE = {
  Destacado: "ready",
  Competente: "info",
  "En desarrollo": "note",
  Crítico: "failed",
} as const;

/** A 0–100 rubric total with its band colour. */
export function ScorePill({ score, showBand = false, className }: { score: number; showBand?: boolean; className?: string }) {
  const band = scoreBand(score);
  return (
    <Badge tone={BAND_TONE[band]} className={cn("tabular-nums", className)} title={band}>
      {score}
      {showBand ? ` · ${band}` : null}
    </Badge>
  );
}

/** A large circular score for detail headers. */
export function ScoreDial({ score, label, size = 96 }: { score: number; label: string; size?: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const band = scoreBand(score);
  const color =
    band === "Destacado" ? "var(--tint-ready-ink)" : band === "Competente" ? "var(--viz-3)" : band === "En desarrollo" ? "var(--viz-4)" : "var(--seg-risk)";
  return (
    <div className="flex shrink-0 flex-col items-center gap-3xs">
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${label}: ${score} de 100`}>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--track)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * circumference} ${circumference}`}
          transform="rotate(-90 50 50)"
        />
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fontSize="26" fontWeight="500" fill="var(--ink)">
          {score}
        </text>
      </svg>
      <span className="text-center text-micro text-ink-muted">{label}</span>
    </div>
  );
}
