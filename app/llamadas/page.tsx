import { Lightbulb } from "lucide-react";
import type { Metadata } from "next";

import { CallsAreaShell } from "@/components/calls/calls-area-shell";
import { CallsTable } from "@/components/calls/calls-table";
import { SameRubricChip } from "@/components/shared/domain-badges";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { atcWeightedScore } from "@/lib/domain/atc-rubric";
import { typificationAgrees } from "@/lib/domain/calls";
import { formatNumber, formatPercent } from "@/lib/format";
import { ADVISOR_BY_ID, advisorShortName } from "@/lib/mock/advisors";
import { ATC_CALLS } from "@/lib/mock/atc-calls";
import { CALLS } from "@/lib/mock/calls";
import { ANALYZED_CALLS_MONTH, TYPIFICATION_AGREEMENT } from "@/lib/mock/insights";
import { callScore } from "@/lib/queries";

export const metadata: Metadata = { title: "Análisis de llamadas" };

export default function CallsPage() {
  const rows = CALLS.map((call) => {
    const advisor = ADVISOR_BY_ID[call.advisorId];
    return { call, advisorName: advisor === undefined ? call.advisorId : advisorShortName(advisor), score: callScore(call) };
  });
  const atcRows = ATC_CALLS.map((call) => {
    const advisor = ADVISOR_BY_ID[call.advisorId];
    return {
      call,
      advisorName: advisor === undefined ? call.advisorId : advisorShortName(advisor),
      score: atcWeightedScore(call.evaluation),
    };
  });
  const sales = CALLS.filter((call) => call.analysis.outcome.value === "sale").length;
  const average = Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length);
  const disagreements = CALLS.filter((call) => !typificationAgrees(call.analysis)).length;

  const salesSection = (
    <>
      <section aria-label="Resumen" className="grid grid-cols-4 gap-md max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard label="Llamadas analizadas (mes)" value={formatNumber(ANALYZED_CALLS_MONTH)} detail={`Muestra de ${CALLS.length} en esta vista`} />
        <StatCard label="Ventas en la muestra" value={`${sales} de ${CALLS.length}`} detail={formatPercent(sales / CALLS.length, 0) + " de cierre"} />
        <StatCard emphasis="hero" label="Puntaje promedio de rúbrica" value={`${average}/100`} detail="Misma escala que el simulador" />
        <StatCard
          label="Acuerdo Inconcert vs IA"
          value={formatPercent(TYPIFICATION_AGREEMENT.overall, 0)}
          detail={`${disagreements} de ${CALLS.length} llamadas de la muestra con tipificación distinta`}
        />
      </section>

      <Notice tone="info" className="mt-xl">
        Ressolve ya analiza llamadas del canal ATQ. Este módulo cubre los canales de venta (calling inbound, outbound y social) y
        sus resultados alimentan el recontacto, el simulador y el modelo de propensión.
      </Notice>

      <Card className="mt-xl" flush eyebrow="Muestra simulada" title="Llamadas de venta recientes" description="Haz clic en una llamada para ver la transcripción, la evidencia y la rúbrica.">
        <CallsTable rows={rows} />
      </Card>
    </>
  );

  return (
    <>
      <PageHeader
        eyebrow="Pilar 2 · Cómo llamar mejor"
        title="Análisis de llamadas"
        description="Cada llamada grabada se transcribe, se separa por hablante y se evalúa con IA según la rúbrica de su área (Ventas, ATC y próximas academias) con evidencia textual."
        meta={<SameRubricChip />}
        actions={
          <ButtonLink href="/llamadas/insights" variant="secondary" icon={<Lightbulb aria-hidden="true" className="size-4" />}>
            Ver insights del mes
          </ButtonLink>
        }
      />

      <CallsAreaShell salesSection={salesSection} atcRows={atcRows} />
    </>
  );
}
