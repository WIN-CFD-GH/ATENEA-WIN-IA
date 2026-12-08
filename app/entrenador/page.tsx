import type { Metadata } from "next";
import Link from "next/link";

import { SameRubricChip, ScorePill } from "@/components/shared/domain-badges";
import { AcademyRoleShell } from "@/components/trainer/academy-role-shell";
import { PersonaCard } from "@/components/trainer/persona-card";
import { ScenarioGenerator } from "@/components/trainer/scenario-generator";
import { ScenarioSelector } from "@/components/trainer/scenario-selector";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { LOSS_REASON_LABELS } from "@/lib/domain/calls";
import { weightedScore } from "@/lib/domain/rubric";
import { draftPersonaFromCall } from "@/lib/domain/scenario";
import { getCommercialSimulationScenarios } from "@/lib/domain/simulation-scenarios";
import { PRACTICE_OUTCOME_LABELS } from "@/lib/domain/trainer";
import { formatClock } from "@/lib/format";
import { ADVISOR_BY_ID, advisorShortName } from "@/lib/mock/advisors";
import { LOST_CALLS } from "@/lib/mock/calls";
import { PERSONA_BY_ID, PERSONAS, PRACTICE_SESSIONS } from "@/lib/mock/trainer";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Simulador de práctica" };

type Props = { searchParams: Promise<{ desde?: string | string[] }> };

export default async function TrainerPage({ searchParams }: Props) {
  const { desde } = await searchParams;
  const fromCall = typeof desde === "string" ? desde : undefined;

  const commercialScenarios = getCommercialSimulationScenarios();

  const options = LOST_CALLS.map((call) => ({
    id: call.id,
    label: `${call.id} · ${call.customerName} · ${call.analysis.lossReason === undefined ? "No venta" : LOSS_REASON_LABELS[call.analysis.lossReason.value]}`,
    summary: call.analysis.summary,
    draft: draftPersonaFromCall(call),
  }));

  const lastReportFor = (personaId: string) =>
    [...PRACTICE_SESSIONS].reverse().find((session) => session.personaId === personaId)?.id;

  const advisorView = (
    <>
      <PageHeader
        eyebrow="Academia Comercial"
        title="Simulador Comercial"
        description="Practica tus habilidades de venta en conversaciones simuladas por voz."
        meta={<Badge tone="ready">{commercialScenarios.length} escenarios disponibles</Badge>}
      />
      <ScenarioSelector
        academy="comercial"
        eyebrow="Academia Comercial · Modo Asesor"
        scenarios={commercialScenarios}
      />
    </>
  );

  const staffView = (
    <>
      <PageHeader
        eyebrow="Pilar 2 · Cómo llamar mejor"
        title="Simulador de práctica"
        description="El asesor practica por voz con clientes simulados antes de llamar a clientes reales. Cada persona tiene información que no revela; el reporte la muestra al final y evalúa con la misma rúbrica que las llamadas reales."
        meta={
          <>
            <SameRubricChip />
            <Badge tone="neutral">{PERSONAS.length} personas</Badge>
            <Badge tone="neutral">{PRACTICE_SESSIONS.length} reportes recientes</Badge>
          </>
        }
      />

      <section aria-labelledby="personas-title" className="flex flex-col gap-md">
        <h2 id="personas-title" className="text-h2">Biblioteca de personas</h2>
        <div className="grid grid-cols-3 gap-lg max-[1280px]:grid-cols-2 max-[800px]:grid-cols-1">
          {PERSONAS.map((persona) => (
            <PersonaCard key={persona.id} persona={persona} lastReportId={lastReportFor(persona.id)} />
          ))}
        </div>
      </section>

      <section id="generar" className="scroll-mt-xl pt-4xl">
        <Card
          eyebrow="De la llamada real a la práctica"
          title="Generar escenario desde llamada perdida"
          description="Cada venta perdida puede convertirse en un cliente simulado con las mismas objeciones, para practicar justo lo que falló."
        >
          <ScenarioGenerator key={fromCall ?? "none"} options={options} initialCallId={fromCall} />
        </Card>
      </section>

      <section className="pt-xl">
        <Card eyebrow="Reportes" title="Sesiones de práctica recientes" flush>
          <div className={TABLE.wrap}>
            <table className={TABLE.table}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Sesión</th>
                  <th className={TABLE.th}>Asesor</th>
                  <th className={TABLE.th}>Persona</th>
                  <th className={TABLE.th}>Resultado</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Rúbrica</th>
                </tr>
              </thead>
              <tbody>
                {PRACTICE_SESSIONS.map((session) => {
                  const advisor = ADVISOR_BY_ID[session.advisorId];
                  const persona = PERSONA_BY_ID[session.personaId];
                  return (
                    <tr key={session.id} className={TABLE.row}>
                      <td className={TABLE.td}>
                        <Link href={`/entrenador/reportes/${session.id}`} className="block text-label">
                          {session.id}
                        </Link>
                        <span className="block text-micro text-ink-muted">
                          {session.dateLabel} · {formatClock(session.durationSec)}
                        </span>
                      </td>
                      <td className={TABLE.td}>{advisor === undefined ? session.advisorId : advisorShortName(advisor)}</td>
                      <td className={TABLE.td}>
                        <span className="block">{persona?.name}</span>
                        <span className="block text-micro text-ink-muted">{persona?.archetype}</span>
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={session.outcome === "accepted" ? "ready" : session.outcome === "rejected" ? "failed" : "note"}>
                          {PRACTICE_OUTCOME_LABELS[session.outcome]}
                        </Badge>
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <ScorePill score={weightedScore(session.evaluation)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <Notice tone="note" className="mt-xl" title="Sesión de voz en preparación">
        La práctica por voz en vivo se está integrando. Los reportes de ejemplo muestran cómo se evalúa cada sesión.
      </Notice>
    </>
  );

  return (
    <AcademyRoleShell
      academy="comercial"
      advisorView={advisorView}
      staffView={staffView}
    />
  );
}
