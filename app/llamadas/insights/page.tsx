import { ArrowRight, Trophy } from "lucide-react";
import type { Metadata } from "next";

import { InsightsAreaShell } from "@/components/calls/insights-area-shell";
import { TranscriptAnalyzer } from "@/components/calls/transcript-analyzer";
import { BarList } from "@/components/charts/bar-list";
import { ColumnChart } from "@/components/charts/column-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { LOSS_REASON_LABELS, OBJECTION_LABELS } from "@/lib/domain/calls";
import { formatClock, formatNumber, formatPercent } from "@/lib/format";
import {
  INSIGHTS_PERIOD,
  LOSS_MOMENTS,
  LOSS_REASONS,
  OBJECTIONS,
  TOP_PERFORMER_PATTERNS,
  TYPIFICATION_AGREEMENT,
} from "@/lib/mock/insights";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Insights de llamadas" };

function formatMetric(value: number, format: "ratio" | "number" | "percent" | "seconds"): string {
  if (format === "percent") return formatPercent(value, 0);
  if (format === "seconds") return formatClock(value);
  if (format === "ratio") return `${formatNumber(value, 2)}×`;
  return formatNumber(value, 1);
}

export default function CallInsightsPage() {
  const totalLost = LOSS_REASONS.reduce((sum, row) => sum + row.count, 0);
  const worstMoment = [...LOSS_MOMENTS].sort((a, b) => b.share - a.share)[0]!;

  const salesSection = (
    <>
      <div className="flex items-center gap-xs">
        <Badge tone="note">{INSIGHTS_PERIOD}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-xl max-[1100px]:grid-cols-1">
        <Card eyebrow="Motivos de pérdida" title={`Por qué se pierden ${formatNumber(totalLost)} ventas`} description="Clasificados por la IA a partir de la transcripción.">
          <BarList
            label="Motivos de pérdida"
            items={LOSS_REASONS.map((row, index) => ({
              key: row.reason,
              label: LOSS_REASON_LABELS[row.reason],
              detail: `${formatNumber(row.count)} llamadas`,
              value: row.count,
              valueLabel: formatPercent(row.count / totalLost, 0),
              color: index === 0 ? "var(--win-orange)" : "var(--viz-2)",
            }))}
          />
          <Notice tone="insight">
            “Precio” y “lo va a pensar” suman {formatPercent((LOSS_REASONS[0]!.count + LOSS_REASONS[1]!.count) / totalLost, 0)}: son
            objeciones entrenables, no pérdidas inevitables.
          </Notice>
        </Card>

        <Card eyebrow="Momento de la pérdida" title={`El cliente se pierde al presentar el precio`} description="Fase de la llamada en la que se produce la pérdida (último turno con interés).">
          <ColumnChart
            label="Pérdidas por fase de la llamada"
            columns={LOSS_MOMENTS.map((row) => ({
              key: row.phase,
              label: row.phase,
              value: row.share,
              valueLabel: formatPercent(row.share, 0),
              highlight: row.phase === worstMoment.phase,
            }))}
          />
          <p className="text-meta text-ink-muted">
            {formatPercent(worstMoment.share, 0)} de las pérdidas ocurre entre {worstMoment.window}, justo después de decir el precio
            y casi siempre sin haber descubierto el uso del cliente.
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
        <Card eyebrow="Objeciones" title="Frecuencia y conversión" flush>
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[420px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Objeción</th>
                  <th className={cn(TABLE.th, TABLE.num)}>% llamadas</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Conversión</th>
                </tr>
              </thead>
              <tbody>
                {OBJECTIONS.map((row) => (
                  <tr key={row.kind} className={TABLE.row}>
                    <td className={TABLE.td}>
                      <span className="block">{OBJECTION_LABELS[row.kind]}</span>
                      <span className="mt-3xs block h-1.5 rounded-pill bg-track">
                        <span className="block h-1.5 rounded-pill bg-viz-2" style={{ width: `${row.share * 100}%` }} />
                      </span>
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>{formatPercent(row.share, 0)}</td>
                    <td className={cn(TABLE.td, TABLE.num, "text-ink-muted")}>{formatPercent(row.conversionWhenRaised, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-2xl pb-xl text-micro text-ink-muted">Conversión: ventas en llamadas donde aparece la objeción.</p>
        </Card>

        <Card
          eyebrow="Mejores asesores vs resto"
          title="Qué hacen distinto los que venden clientes de valor"
          action={<Badge tone="ready" icon={<Trophy aria-hidden="true" className="size-3" />}>Top 25%</Badge>}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[560px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Comportamiento</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Top</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Resto</th>
                </tr>
              </thead>
              <tbody>
                {TOP_PERFORMER_PATTERNS.map((row) => (
                  <tr key={row.metric} className={TABLE.row}>
                    <td className={TABLE.td}>
                      <span className="block">{row.metric}</span>
                      <span className="block text-micro text-ink-muted">{row.insight}</span>
                    </td>
                    <td className={cn(TABLE.td, TABLE.num, "font-medium text-tint-ready-ink")}>{formatMetric(row.top, row.format)}</td>
                    <td className={cn(TABLE.td, TABLE.num, "text-ink-muted")}>{formatMetric(row.rest, row.format)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flex items-center gap-2xs px-2xl pb-xl text-meta text-win-orange-deep">
            <ArrowRight aria-hidden="true" className="size-4" /> Estos patrones se convierten en criterios de la rúbrica y en
            escenarios del simulador.
          </p>
        </Card>
      </div>

      <Card
        className="mt-xl"
        eyebrow="Tipificación"
        title={`Inconcert y la IA coinciden en el ${formatPercent(TYPIFICATION_AGREEMENT.overall, 0)} de las llamadas`}
        description="Las tipificaciones genéricas (“Volver a llamar”, “No interesado”) esconden el motivo real. La IA lo recupera de la transcripción."
      >
        <ul className="m-0 grid list-none grid-cols-5 gap-md p-0 max-[1280px]:grid-cols-2 max-[640px]:grid-cols-1">
          {TYPIFICATION_AGREEMENT.byCode.map((row) => (
            <li key={row.code} className="flex flex-col gap-xs rounded-card bg-white p-lg shadow-tile">
              <span className="text-micro text-ink-muted">Código Inconcert</span>
              <span className="text-label font-medium">{row.code}</span>
              <span className={cn("text-figure font-medium leading-none tabular-nums", row.agreement < 0.5 ? "text-tint-failed-ink" : "text-tint-ready-ink")}>
                {formatPercent(row.agreement, 0)}
              </span>
              <span className="text-micro text-ink-muted">de acuerdo con la IA</span>
              {row.aiBreakdown.length === 0 ? null : (
                <ul className="m-0 flex list-none flex-col gap-3xs border-t border-line-hair p-0 pt-xs text-micro">
                  {row.aiBreakdown.map((item) => (
                    <li key={item.label} className="flex justify-between gap-xs">
                      <span>{item.label}</span>
                      <span className="tabular-nums text-ink-muted">{formatPercent(item.share, 0)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <TranscriptAnalyzer />
    </>
  );

  return (
    <>
      <PageHeader
        eyebrow="Pilar 2 · Cómo llamar mejor"
        title="Insights de llamadas"
        description="Lo que hoy no se registra: motivos de pérdida en Ventas, detonantes de hostilidad y adherencia al protocolo en ATC, y próximas áreas."
      />

      <InsightsAreaShell salesSection={salesSection} />
    </>
  );
}
