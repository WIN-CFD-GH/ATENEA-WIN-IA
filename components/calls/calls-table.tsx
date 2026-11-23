"use client";

import Link from "next/link";
import { useState } from "react";

import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { TABLE } from "@/components/ui/table";
import { CHANNEL_LABELS, type Channel } from "@/lib/domain/catalog";
import { INTEREST_LABELS, LOSS_REASON_LABELS, OBJECTION_LABELS, type SalesCall } from "@/lib/domain/calls";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

export type CallRow = {
  call: SalesCall;
  advisorName: string;
  score: number;
};

type OutcomeFilter = "all" | "sale" | "no-sale";

/** The analysed sales calls, filterable by outcome, channel and advisor. */
export function CallsTable({ rows }: { rows: readonly CallRow[] }) {
  const [outcome, setOutcome] = useState<OutcomeFilter>("all");
  const [channel, setChannel] = useState<"all" | Channel>("all");
  const [advisor, setAdvisor] = useState<string>("all");

  const channels = [...new Set(rows.map((row) => row.call.channel))];
  const advisors = [...new Map(rows.map((row) => [row.call.advisorId, row.advisorName])).entries()];
  const visible = rows.filter(
    ({ call }) =>
      (outcome === "all" || call.analysis.outcome.value === outcome) &&
      (channel === "all" || call.channel === channel) &&
      (advisor === "all" || call.advisorId === advisor),
  );

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-sm border-b border-line px-2xl pb-md">
        <Segmented
          label="Resultado"
          value={outcome}
          onChange={setOutcome}
          options={[
            { value: "all", label: "Todas", count: rows.length },
            { value: "sale", label: "Venta", count: rows.filter((row) => row.call.analysis.outcome.value === "sale").length },
            { value: "no-sale", label: "No venta", count: rows.filter((row) => row.call.analysis.outcome.value === "no-sale").length },
          ]}
        />
        <Segmented
          label="Canal"
          value={channel}
          onChange={setChannel}
          options={[{ value: "all", label: "Todos" }, ...channels.map((value) => ({ value, label: CHANNEL_LABELS[value] }))]}
        />
        <label className="flex flex-wrap items-center gap-xs">
          <span className="pr-2xs text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Asesor</span>
          <select
            value={advisor}
            onChange={(event) => setAdvisor(event.target.value)}
            className="h-(--control-xs) rounded-pill border border-line-strong bg-white/80 px-md text-meta"
          >
            <option value="all">Todos los asesores</option>
            {advisors.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={TABLE.wrap}>
        <table className={cn(TABLE.table, "min-w-[1120px]")}>
          <thead>
            <tr className={TABLE.headRow}>
              <th className={TABLE.th}>Llamada</th>
              <th className={TABLE.th}>Cliente</th>
              <th className={TABLE.th}>Asesor · canal</th>
              <th className={TABLE.th}>Resultado</th>
              <th className={TABLE.th}>Motivo de pérdida</th>
              <th className={TABLE.th}>Objeciones</th>
              <th className={TABLE.th}>Competidor</th>
              <th className={TABLE.th}>Interés</th>
              <th className={cn(TABLE.th, TABLE.num)}>Rúbrica</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ call, advisorName, score }) => {
              const { analysis } = call;
              const sale = analysis.outcome.value === "sale";
              return (
                <tr key={call.id} className={TABLE.row}>
                  <td className={TABLE.td}>
                    <Link href={`/llamadas/${call.id}`} className="block text-label">
                      {call.id}
                    </Link>
                    <span className="block whitespace-nowrap text-micro text-ink-muted">
                      {call.dateLabel} · {formatClock(call.durationSec)}
                    </span>
                  </td>
                  <td className={TABLE.td}>
                    <span className="block">{call.customerName}</span>
                    <span className="block text-micro text-ink-muted">{call.district}</span>
                  </td>
                  <td className={TABLE.td}>
                    <span className="block whitespace-nowrap">{advisorName}</span>
                    <span className="block text-micro text-ink-muted">{CHANNEL_LABELS[call.channel]}</span>
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone={sale ? "ready" : "failed"}>{sale ? "Venta" : "No venta"}</Badge>
                  </td>
                  <td className={TABLE.td}>{analysis.lossReason === undefined ? <span className="text-ink-faint">—</span> : LOSS_REASON_LABELS[analysis.lossReason.value]}</td>
                  <td className={TABLE.td}>
                    <span className="flex max-w-[220px] flex-wrap gap-3xs">
                      {analysis.objections.length === 0 ? <span className="text-ink-faint">—</span> : null}
                      {analysis.objections.slice(0, 3).map((kind) => (
                        <Badge key={kind} tone="neutral">
                          {OBJECTION_LABELS[kind]}
                        </Badge>
                      ))}
                    </span>
                  </td>
                  <td className={TABLE.td}>{analysis.competitor?.value ?? <span className="text-ink-faint">—</span>}</td>
                  <td className={TABLE.td}>
                    <Badge tone={analysis.interest.value === "high" ? "ready" : analysis.interest.value === "medium" ? "note" : "neutral"}>
                      {INTEREST_LABELS[analysis.interest.value]}
                    </Badge>
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>
                    <ScorePill score={score} />
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-2xl py-2xl text-center text-ink-muted">
                  No hay llamadas con estos filtros.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
