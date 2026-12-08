import { Layers } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { ATC_RUBRIC, ATC_RUBRIC_NAME } from "@/lib/domain/atc-rubric";
import { RUBRIC, RUBRIC_NAME } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Rúbricas · Administrador",
};

export default function AdminRubricasPage() {
  return (
    <RoleGuard permission="view:rubricas">
      <PageHeader
        eyebrow="Vista Administrador · Contenido y Calidad"
        title="Rúbricas de Evaluación"
        description="Criterios y pesos oficiales aplicados por los evaluadores IA de Comercial y ATC (sin alteración)."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <div className="grid grid-cols-1 gap-xl">
        <Card
          eyebrow="Academia Comercial"
          title={RUBRIC_NAME}
          action={<Layers aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[540px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Criterio</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Peso</th>
                  <th className={TABLE.th}>Descripción</th>
                </tr>
              </thead>
              <tbody>
                {RUBRIC.map((item) => (
                  <tr key={item.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>{item.label}</td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <Badge tone="neutral">{item.weight}%</Badge>
                    </td>
                    <td className={cn(TABLE.td, "text-ink-muted")}>{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          eyebrow="Academia ATC"
          title={ATC_RUBRIC_NAME}
          action={<Layers aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[540px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Criterio</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Peso</th>
                  <th className={TABLE.th}>Descripción</th>
                </tr>
              </thead>
              <tbody>
                {ATC_RUBRIC.map((item) => (
                  <tr key={item.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>{item.label}</td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <Badge tone="neutral">{item.weight}%</Badge>
                    </td>
                    <td className={cn(TABLE.td, "text-ink-muted")}>{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </RoleGuard>
  );
}
