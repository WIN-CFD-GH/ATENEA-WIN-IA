import { Layers } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { TEAM_LEARNING_PROGRESS } from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Progreso de Rutas · Supervisor",
};

export default function SupervisorRutasPage() {
  return (
    <RoleGuard permission="view:supervisor-rutas">
      <PageHeader
        eyebrow="Vista Supervisor · Prioridad 2"
        title="Progreso de Rutas"
        description="Monitorea el avance de cada asesor en las rutas de aprendizaje Comercial y ATC."
        meta={<Badge tone="note">Modo Supervisor</Badge>}
      />

      <Card
        eyebrow="Seguimiento por academia"
        title="Avance del equipo en Rutas de Aprendizaje"
        action={<Layers aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[640px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Asesor</th>
                <th className={TABLE.th}>Comercial</th>
                <th className={TABLE.th}>ATC</th>
                <th className={cn(TABLE.th, TABLE.num)}>Módulos</th>
                <th className={cn(TABLE.th, TABLE.num)}>Certificaciones</th>
              </tr>
            </thead>
            <tbody>
              {TEAM_LEARNING_PROGRESS.map((row) => (
                <tr key={row.advisorId} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>
                    <Link href={`/coaching/${row.advisorId}`} className="hover:text-win-orange">
                      {row.advisorName}
                    </Link>
                  </td>
                  <td className={TABLE.td}>
                    <div className="flex items-center gap-sm min-w-[130px]">
                      <Meter value={row.commercialPercent} color="var(--win-yellow)" />
                      <span className="text-meta font-medium text-ink">{row.commercialPercent}%</span>
                    </div>
                  </td>
                  <td className={TABLE.td}>
                    <div className="flex items-center gap-sm min-w-[130px]">
                      <Meter value={row.atcPercent} color="var(--win-yellow)" />
                      <span className="text-meta font-medium text-ink">{row.atcPercent}%</span>
                    </div>
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>
                    {row.completedModules}/{row.totalModules}
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>
                    <Badge tone={row.certificationsObtained > 0 ? "ready" : "neutral"}>
                      {row.certificationsObtained}
                    </Badge>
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
