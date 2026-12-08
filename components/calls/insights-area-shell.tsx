"use client";

import { ArrowRight, Trophy } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { CallAreaId } from "@/components/calls/calls-area-shell";
import { BarList } from "@/components/charts/bar-list";
import { ColumnChart } from "@/components/charts/column-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { TABLE } from "@/components/ui/table";
import { formatNumber, formatPercent } from "@/lib/format";
import {
  ATC_ESCALATION_TRIGGERS,
  ATC_INSIGHTS_PERIOD,
  ATC_PROTOCOL_COMPLIANCE,
  ATC_SCENARIO_VOLUME,
  ATC_TOP_PATTERNS,
} from "@/lib/mock/atc-insights";
import { cn } from "@/lib/utils";

const AREAS: readonly { id: CallAreaId; label: string; status: "active" | "prepared" }[] = [
  { id: "ventas", label: "Ventas", status: "active" },
  { id: "atc", label: "ATC", status: "active" },
  { id: "fidelizaciones", label: "Fidelizaciones", status: "prepared" },
  { id: "reclamos", label: "Reclamos", status: "prepared" },
  { id: "at", label: "Atención Tecnológica", status: "prepared" },
];

const PREPARED_INSIGHTS: Record<
  Exclude<CallAreaId, "ventas" | "atc">,
  { eyebrow: string; title: string; description: string; metrics: readonly string[] }
> = {
  fidelizaciones: {
    eyebrow: "Insights preparados · Fidelizaciones",
    title: "Insights de retención y bajas (en preparación)",
    description:
      "Consolidará motivos reales de solicitud de baja, efectividad de ofertas de retención, uso de excepciones (+60 días) y tasa de recuperación por perfil.",
    metrics: ["Motivos reales de baja", "Efectividad de ofertas", "Cumplimiento de horario L–S", "Tasa de retención"],
  },
  reclamos: {
    eyebrow: "Insights preparados · Reclamos",
    title: "Insights de quejas, reclamos y OSIPTEL (en preparación)",
    description:
      "Analizará causas raíz de reclamos formales, cumplimiento de plazos regulatorios, lectura de resoluciones y adherencia al flujo sin derivación indebida.",
    metrics: ["Causas de reclamo", "Cumplimiento de plazos", "Validación completa", "Reincidencia por motivo"],
  },
  at: {
    eyebrow: "Insights preparados · Atención Tecnológica",
    title: "Insights de soporte técnico y visitas (en preparación)",
    description:
      "Medirá efectividad de descartes en 1ra línea, reducción de visitas técnicas evitables, uso de lenguaje sin tecnicismos y cumplimiento de SLA (LOS Verde / Gamer).",
    metrics: ["Resolución en 1er contacto", "Visitas técnicas evitables", "Claridad sin tecnicismos", "Cumplimiento de SLA 20 min"],
  },
};

export function InsightsAreaShell({ salesSection }: { salesSection: ReactNode }) {
  const [area, setArea] = useState<CallAreaId>("ventas");

  const totalAtc = ATC_SCENARIO_VOLUME.reduce((sum, r) => sum + r.count, 0);
  const worstTrigger = [...ATC_ESCALATION_TRIGGERS].sort((a, b) => b.share - a.share)[0]!;

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-wrap items-center gap-xs" role="tablist" aria-label="Áreas de insights de llamadas">
        {AREAS.map((item) => {
          const active = area === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setArea(item.id)}
              className={cn(
                "inline-flex items-center gap-xs rounded-pill border px-md py-xs text-meta font-medium transition-colors",
                active
                  ? "border-orange bg-orange text-white"
                  : "border-line bg-surface text-ink-muted hover:text-ink",
              )}
            >
              <span>{item.label}</span>
              {item.status === "prepared" ? (
                <span className={cn("text-micro", active ? "text-white/80" : "text-ink-muted")}>· Próximamente</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {area === "ventas" ? salesSection : null}

      {area === "atc" ? (
        <div className="flex flex-col gap-xl">
          <div className="flex items-center gap-xs">
            <Badge tone="note">{ATC_INSIGHTS_PERIOD}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-xl max-[1100px]:grid-cols-1">
            <Card
              eyebrow="Volumen por gestión"
              title={`Distribución de ${formatNumber(totalAtc)} llamadas ATC`}
              description="Clasificadas por los 9 escenarios vigentes del protocolo ATC (sin Portabilidad)."
            >
              <BarList
                label="Escenarios ATC"
                items={ATC_SCENARIO_VOLUME.map((row, index) => ({
                  key: row.id,
                  label: row.label,
                  detail: `${formatNumber(row.count)} llamadas`,
                  value: row.count,
                  valueLabel: formatPercent(row.count / totalAtc, 0),
                  color: index === 0 ? "var(--win-orange)" : "var(--viz-2)",
                }))}
              />
              <Notice tone="insight">
                Facturación y Consulta de saldo concentran {formatPercent((ATC_SCENARIO_VOLUME[0]!.count + ATC_SCENARIO_VOLUME[1]!.count) / totalAtc, 0)} del volumen entrante: reforzar autogestión en App Mi WIN reduce recontactos.
              </Notice>
            </Card>

            <Card
              eyebrow="Escalamiento de hostilidad"
              title="Qué detona el salto de Nivel 1 a Nivel 4–5"
              description="Incumplimientos del protocolo donde el cliente pasa de tranquilo a molesto o crítico."
            >
              <ColumnChart
                label="Detonantes de hostilidad"
                columns={ATC_ESCALATION_TRIGGERS.map((row) => ({
                  key: row.trigger,
                  label: row.trigger,
                  value: row.share,
                  valueLabel: formatPercent(row.share, 0),
                  highlight: row.trigger === worstTrigger.trigger,
                }))}
              />
              <p className="text-meta text-ink-muted">
                El {formatPercent(worstTrigger.share, 0)} de los escalamientos ocurre por esperas mayores a 60 segundos o sin justificación previa.
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-xl max-[1100px]:grid-cols-1">
            <Card eyebrow="Pauta de Calidad ATC" title="Adherencia por regla del protocolo" flush>
              <div className={TABLE.wrap}>
                <table className={cn(TABLE.table, "min-w-[420px]")}>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th className={TABLE.th}>Criterio del protocolo</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Cumplimiento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ATC_PROTOCOL_COMPLIANCE.map((row) => (
                      <tr key={row.rule} className={TABLE.row}>
                        <td className={TABLE.td}>
                          <span className="block">{row.rule}</span>
                          <span className="block text-micro text-ink-muted">{row.note}</span>
                        </td>
                        <td
                          className={cn(
                            TABLE.td,
                            TABLE.num,
                            row.compliance < 0.7 ? "font-medium text-tint-failed-ink" : "font-medium text-tint-ready-ink",
                          )}
                        >
                          {formatPercent(row.compliance, 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card
              eyebrow="Mejores asesores ATC vs resto"
              title="Qué hacen distinto quienes contienen y resuelven al primer contacto"
              action={
                <Badge tone="ready" icon={<Trophy aria-hidden="true" className="size-3" />}>
                  Top 25%
                </Badge>
              }
              flush
            >
              <div className={TABLE.wrap}>
                <table className={cn(TABLE.table, "min-w-[520px]")}>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th className={TABLE.th}>Comportamiento</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Top</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Resto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ATC_TOP_PATTERNS.map((row) => (
                      <tr key={row.metric} className={TABLE.row}>
                        <td className={TABLE.td}>
                          <span className="block">{row.metric}</span>
                          <span className="block text-micro text-ink-muted">{row.insight}</span>
                        </td>
                        <td className={cn(TABLE.td, TABLE.num, "font-medium text-tint-ready-ink")}>{row.top}</td>
                        <td className={cn(TABLE.td, TABLE.num, "text-ink-muted")}>{row.rest}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="flex items-center gap-2xs px-2xl pb-xl text-meta text-win-orange-deep">
                <ArrowRight aria-hidden="true" className="size-4" /> Estos hallazgos alimentan las tarjetas del Modo Coaching y la progresión del Simulador ATC.
              </p>
            </Card>
          </div>
        </div>
      ) : null}

      {area !== "ventas" && area !== "atc" ? (
        <Card
          eyebrow={PREPARED_INSIGHTS[area].eyebrow}
          title={PREPARED_INSIGHTS[area].title}
          action={<Badge tone="note">En preparación</Badge>}
        >
          <p className="text-body text-ink-muted">{PREPARED_INSIGHTS[area].description}</p>
          <div className="flex flex-wrap gap-xs pt-xs">
            {PREPARED_INSIGHTS[area].metrics.map((m) => (
              <Badge key={m} tone="neutral">
                {m}
              </Badge>
            ))}
          </div>
          <Notice tone="note" className="mt-sm">
            Módulo preparado para conectarse con la base documental en `conocimiento/{area}/` en cuanto se habiliten las llamadas del área.
          </Notice>
        </Card>
      ) : null}
    </div>
  );
}
