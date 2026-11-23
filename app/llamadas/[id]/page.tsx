import { ArrowLeft, Quote } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CallActions } from "@/components/calls/call-actions";
import { CallAnalysisView } from "@/components/calls/call-analysis-view";
import { CallWorkspace } from "@/components/calls/call-workspace";
import { RubricScorecard } from "@/components/shared/rubric-scorecard";
import { SameRubricChip, ScoreDial } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { CHANNEL_LABELS } from "@/lib/domain/catalog";
import {
  INTEREST_LABELS,
  LOSS_REASON_LABELS,
  OBJECTION_LABELS,
  typificationAgrees,
  type Evidenced,
} from "@/lib/domain/calls";
import { scoreBand } from "@/lib/domain/rubric";
import { formatClock } from "@/lib/format";
import { ADVISOR_BY_ID } from "@/lib/mock/advisors";
import { CALLS, CALL_BY_ID } from "@/lib/mock/calls";
import { CAMPAIGN_BY_ID } from "@/lib/mock/campaigns";
import { callScore } from "@/lib/queries";

type Params = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CALLS.map((call) => ({ id: call.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  return { title: `Llamada ${id}` };
}

function EvidenceField<T>({ label, field, render }: { label: string; field: Evidenced<T>; render: (value: T) => string }) {
  return (
    <div className="flex flex-col gap-3xs border-b border-tile-hairline pb-sm last:border-b-0 last:pb-0">
      <dt className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">{label}</dt>
      <dd className="m-0 flex flex-col gap-3xs">
        <span className="text-label font-medium">{render(field.value)}</span>
        <span className="flex gap-2xs text-meta text-ink-muted">
          <Quote aria-hidden="true" className="mt-[3px] size-3 shrink-0" />
          <span>
            “{field.quote}” <span className="tabular-nums text-ink-faint">· {formatClock(field.at)}</span>
          </span>
        </span>
      </dd>
    </div>
  );
}

export default async function CallDetailPage({ params }: Params) {
  const { id } = await params;
  const call = CALL_BY_ID[id];
  if (call === undefined) notFound();

  const { analysis } = call;
  const advisor = ADVISOR_BY_ID[call.advisorId];
  const campaign = CAMPAIGN_BY_ID[call.campaignId];
  const score = callScore(call);
  const sale = analysis.outcome.value === "sale";
  const agrees = typificationAgrees(analysis);

  return (
    <>
      <Link href="/llamadas" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver a llamadas
      </Link>
      <PageHeader
        eyebrow={`Pilar 2 · Llamada ${call.id}`}
        title={`${call.customerName} · ${advisor?.name ?? ""}`}
        description={`${call.dateLabel} · ${formatClock(call.durationSec)} · ${CHANNEL_LABELS[call.channel]} · ${campaign?.name ?? ""} · ${call.district}`}
        meta={
          <>
            <Badge tone={sale ? "ready" : "failed"}>{sale ? "Venta" : "No venta"}</Badge>
            {call.leadId === undefined ? null : <span className="text-meta text-ink-muted">Lead {call.leadId}</span>}
          </>
        }
        actions={<CallActions callId={call.id} />}
      />

      <CallAnalysisView
        precomputedTotal={score}
        turns={call.turns.map((turn) => ({ role: turn.speaker, text: turn.text }))}
        context={{ kind: "real", channel: CHANNEL_LABELS[call.channel] }}
        workspace={<CallWorkspace callId={call.id} durationSec={call.durationSec} turns={call.turns} transcriptKind={call.transcriptKind} />}
        precomputed={{
          rubric: (
            <Card eyebrow="Rúbrica comercial" title="Evaluación criterio por criterio" action={<SameRubricChip />}>
              <RubricScorecard scores={analysis.rubric} evidenceLabel="Evidencia de la llamada" />
            </Card>
          ),
          summary: (
            <Card tone="focal" eyebrow="Resumen de la IA" title={sale ? "Venta cerrada" : "No se cerró la venta"}>
              <div className="flex items-center gap-lg">
                <ScoreDial score={score} label={`Rúbrica · ${scoreBand(score)}`} />
                <p className="text-meta">{analysis.summary}</p>
              </div>
              <p className="rounded-panel bg-white/70 px-md py-sm text-meta">
                <strong className="font-medium">Siguiente mejor acción:</strong> {analysis.nextBestAction}
              </p>
            </Card>
          ),
          outcome: (
            <Card eyebrow="Resultado de la llamada" title="Lo que dijo el cliente" description="Cada campo viene con la cita que lo respalda.">
              <dl className="m-0 flex flex-col gap-sm">
                <EvidenceField label="Resultado" field={analysis.outcome} render={(value) => (value === "sale" ? "Venta" : "No venta")} />
                {analysis.lossReason === undefined ? null : (
                  <EvidenceField label="Motivo de pérdida" field={analysis.lossReason} render={(value) => LOSS_REASON_LABELS[value]} />
                )}
                {analysis.competitor === undefined ? null : (
                  <EvidenceField label="Competidor mencionado" field={analysis.competitor} render={(value) => value} />
                )}
                <EvidenceField label="Nivel de interés" field={analysis.interest} render={(value) => INTEREST_LABELS[value]} />
                <EvidenceField label="Plan ofrecido" field={analysis.planOffered} render={(value) => value} />
              </dl>
              {analysis.objections.length === 0 ? null : (
                <div className="flex flex-wrap items-center gap-2xs">
                  <span className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Objeciones</span>
                  {analysis.objections.map((kind) => (
                    <Badge key={kind} tone="neutral">
                      {OBJECTION_LABELS[kind]}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          ),
        }}
        aside={
          <Card eyebrow="Tipificación" title="Inconcert vs IA">
            <div className="grid grid-cols-2 gap-md">
              <div className="flex flex-col gap-3xs rounded-panel bg-tint-neutral-bg px-md py-sm">
                <span className="text-micro text-ink-muted">Asesor en Inconcert</span>
                <span className="text-label font-medium">{analysis.inconcertTypification}</span>
              </div>
              <div className="flex flex-col gap-3xs rounded-panel bg-tint-info-bg px-md py-sm">
                <span className="text-micro text-tint-info-ink">IA sobre la transcripción</span>
                <span className="text-label font-medium">{analysis.aiTypification}</span>
              </div>
            </div>
            <Badge tone={agrees ? "ready" : "progress"} className="self-start">
              {agrees ? "Coinciden" : "No coinciden: la IA reclasifica la llamada"}
            </Badge>
            {agrees ? null : (
              <p className="text-meta text-ink-muted">
                “{analysis.inconcertTypification}” no dice por qué se perdió. La tipificación de la IA alimenta el motivo de
                recontacto y las estadísticas de pérdida.
              </p>
            )}
          </Card>
        }
      />
    </>
  );
}
