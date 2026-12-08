"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ScorePill } from "@/components/shared/domain-badges";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { TABLE } from "@/components/ui/table";
import { atcWeightedScore } from "@/lib/domain/atc-rubric";
import { ATC_OUTCOME_LABELS, type AtcOutcome } from "@/lib/domain/atc-trainer";
import { formatClock } from "@/lib/format";
import type { AtcCall } from "@/lib/mock/atc-calls";
import { cn } from "@/lib/utils";

type Row = { call: AtcCall; advisorName: string; score: number };

const OUTCOME_TONE: Record<AtcOutcome, BadgeTone> = {
  resolved: "ready",
  transferred: "info",
  unresolved: "failed",
};

const HOSTILITY_TONE: Record<1 | 2 | 3 | 4 | 5, BadgeTone> = {
  1: "ready",
  2: "info",
  3: "progress",
  4: "orange",
  5: "failed",
};

export function AtcCallsTable({ rows }: { rows: readonly Row[] }) {
  const [outcomeFilter, setOutcomeFilter] = useState<"all" | AtcOutcome>("all");
  const [scenarioFilter, setScenarioFilter] = useState<string>("all");

  const scenarios = useMemo(() => {
    const seen = new Map<string, string>();
    for (const r of rows) seen.set(r.call.scenarioId, r.call.scenarioTitle);
    return [...seen.entries()];
  }, [rows]);

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (outcomeFilter !== "all" && r.call.outcome !== outcomeFilter) return false;
        if (scenarioFilter !== "all" && r.call.scenarioId !== scenarioFilter) return false;
        return true;
      }),
    [outcomeFilter, rows, scenarioFilter],
  );

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-md border-b border-line px-2xl py-md max-[900px]:px-lg">
        <div className="flex flex-wrap items-center gap-xs">
          <span className="text-micro uppercase tracking-eyebrow text-ink-muted">Resultado</span>
          {(
            [
              ["all", "Todas"],
              ["resolved", "Resuelta + encuesta"],
              ["transferred", "Derivada"],
              ["unresolved", "Sin resolución"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setOutcomeFilter(val)}
              className={cn(
                "rounded-pill border px-sm py-3xs text-meta transition-colors",
                outcomeFilter === val
                  ? "border-orange bg-orange text-white"
                  : "border-line bg-surface text-ink-muted hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-xs">
          <span className="text-micro uppercase tracking-eyebrow text-ink-muted">Gestión</span>
          <button
            type="button"
            onClick={() => setScenarioFilter("all")}
            className={cn(
              "rounded-pill border px-sm py-3xs text-meta transition-colors",
              scenarioFilter === "all"
                ? "border-orange bg-orange text-white"
                : "border-line bg-surface text-ink-muted hover:text-ink",
            )}
          >
            Todas
          </button>
          {scenarios.map(([id, title]) => (
            <button
              key={id}
              type="button"
              onClick={() => setScenarioFilter(id)}
              className={cn(
                "rounded-pill border px-sm py-3xs text-meta transition-colors",
                scenarioFilter === id
                  ? "border-orange bg-orange text-white"
                  : "border-line bg-surface text-ink-muted hover:text-ink",
              )}
            >
              {title}
            </button>
          ))}
        </div>
      </div>

      <div className={TABLE.wrap}>
        <table className={TABLE.table}>
          <thead>
            <tr className={TABLE.headRow}>
              <th className={TABLE.th}>Llamada</th>
              <th className={TABLE.th}>Gestión</th>
              <th className={TABLE.th}>Asesor</th>
              <th className={TABLE.th}>Cliente</th>
              <th className={TABLE.th}>Hostilidad</th>
              <th className={TABLE.th}>Resultado</th>
              <th className={TABLE.th}>Duración</th>
              <th className={`${TABLE.th} text-right`}>Nota ATC</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(({ call, advisorName, score }) => (
              <tr key={call.id} className={TABLE.row}>
                <td className={TABLE.td}>
                  <Link href={`/llamadas/atc/${call.id}`} className="font-medium text-ink hover:underline">
                    {call.id}
                  </Link>
                  <div className="text-micro text-ink-muted">{call.dateLabel}</div>
                </td>
                <td className={TABLE.td}>{call.scenarioTitle}</td>
                <td className={TABLE.td}>{advisorName}</td>
                <td className={TABLE.td}>{call.customerName}</td>
                <td className={TABLE.td}>
                  <Badge tone={HOSTILITY_TONE[call.hostilityReached]}>Nivel {call.hostilityReached}</Badge>
                </td>
                <td className={TABLE.td}>
                  <Badge tone={OUTCOME_TONE[call.outcome]}>{ATC_OUTCOME_LABELS[call.outcome]}</Badge>
                </td>
                <td className={TABLE.td}>{formatClock(call.durationSec)}</td>
                <td className={`${TABLE.td} text-right`}>
                  <ScorePill score={score || atcWeightedScore(call.evaluation)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
