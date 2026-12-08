import { Award } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { weightedScore } from "@/lib/domain/rubric";
import { ADVISORS, advisorShortName } from "@/lib/mock/advisors";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Seguimiento de Certificaciones",
};

export default function CertificacionesPage() {
  const rows = ADVISORS.map((advisor, idx) => {
    const practiceScore = weightedScore(advisor.practiceScores);
    const commercialStatus =
      practiceScore >= 85 && advisor.practiceSessions >= 5
        ? ("Aprobada" as const)
        : advisor.practiceSessions >= 2
          ? ("En curso" as const)
          : ("Pendiente" as const);
    const atcStatus =
      idx === 0
        ? ("Aprobada" as const)
        : idx === 1
          ? ("En curso" as const)
          : idx === 2
            ? ("Vencida" as const)
            : ("Pendiente" as const);
    return { advisor, practiceScore, commercialStatus, atcStatus };
  });

  const toneFor = (status: "Pendiente" | "En curso" | "Aprobada" | "Vencida") =>
    status === "Aprobada"
      ? ("ready" as const)
      : status === "En curso"
        ? ("progress" as const)
        : status === "Vencida"
          ? ("failed" as const)
          : ("neutral" as const);

  return (
    <RoleGuard permission="view:certificaciones">
      <PageHeader
        eyebrow="Seguimiento · Prioridad 2"
        title="Seguimiento de Certificaciones"
        description="Monitoreo de certificaciones por asesor en Academia Comercial y Academia ATC."
        meta={<Badge tone="note">Umbral oficial: 85/100</Badge>}
      />

      <Card
        eyebrow="Equipo"
        title="Estado de certificaciones por asesor"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[560px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Asesor</th>
                <th className={cn(TABLE.th, TABLE.num)}>Práctica</th>
                <th className={cn(TABLE.th, TABLE.num)}>Sesiones</th>
                <th className={TABLE.th}>Comercial</th>
                <th className={TABLE.th}>ATC</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ advisor, practiceScore, commercialStatus, atcStatus }) => (
                <tr key={advisor.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>
                    {advisorShortName(advisor)}
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>
                    <ScorePill score={practiceScore} />
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>{advisor.practiceSessions}</td>
                  <td className={TABLE.td}>
                    <Badge tone={toneFor(commercialStatus)}>{commercialStatus}</Badge>
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone={toneFor(atcStatus)}>{atcStatus}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </RoleGuard>
  );
}
