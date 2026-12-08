"use client";

import { FileBarChart2 } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import {
  AcademyFilter,
  useAccessibleAcademies,
} from "@/components/shared/academy-filter";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABELS } from "@/lib/auth/academies";
import { RUBRIC, weightedScore } from "@/lib/domain/rubric";
import { ADVISORS } from "@/lib/mock/advisors";
import { cn } from "@/lib/utils";

export function MisReportesView() {
  const { fullName } = useRole();
  const {
    accessibleAcademies,
    selectedAcademy,
    setSelectedAcademy,
  } = useAccessibleAcademies(["comercial", "atc"]);

  const advisor = ADVISORS[0];
  const practiceTotal = advisor ? weightedScore(advisor.practiceScores) : 0;
  const displayName = fullName ?? advisor?.name ?? "Asesor";

  const academyDetail =
    selectedAcademy === "all"
      ? accessibleAcademies.map((a) => ACADEMY_LABELS[a]).join(" y ")
      : `Academia ${ACADEMY_LABELS[selectedAcademy]}`;

  return (
    <>
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Reportes"
        description="Resultados de tus prácticas recientes y desglose por criterio de desempeño."
        meta={<Badge tone="ready">{displayName}</Badge>}
        actions={
          <ButtonLink href="/mis-practicas" variant="secondary" size="sm">
            Nueva práctica
          </ButtonLink>
        }
      />

      <AcademyFilter
        academies={accessibleAcademies}
        value={selectedAcademy}
        onChange={setSelectedAcademy}
        className="mb-lg"
      />

      <section
        aria-label="Resumen de reportes"
        className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1"
      >
        <StatCard
          emphasis="hero"
          label="Promedio en práctica"
          value={`${practiceTotal}/100`}
          detail="Últimas sesiones registradas"
        />
        <StatCard
          label="Sesiones completadas"
          value={`${advisor?.practiceSessions ?? 0}`}
          detail={academyDetail}
        />
        <StatCard
          label="Meta recomendada"
          value="85/100"
          detail="Para optar por certificación"
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow={`Desempeño individual · ${academyDetail}`}
        title="Resultado por criterio en práctica"
        action={<FileBarChart2 aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[480px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Criterio</th>
                <th className={cn(TABLE.th, TABLE.num)}>Mi puntaje en práctica</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {RUBRIC.map((criterion) => {
                const score = advisor?.practiceScores[criterion.id] ?? 0;
                return (
                  <tr key={criterion.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>
                      {criterion.label}
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <ScorePill score={score} />
                    </td>
                    <td className={TABLE.td}>
                      <Badge
                        tone={score >= 80 ? "ready" : score >= 65 ? "note" : "orange"}
                      >
                        {score >= 80
                          ? "Consolidado"
                          : score >= 65
                            ? "En progreso"
                            : "Reforzar"}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
