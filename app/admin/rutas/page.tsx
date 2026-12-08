import { Layers } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { LEARNING_PATHS } from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Administración de Rutas · Administrador",
};

export default function AdminRutasPage() {
  return (
    <RoleGuard permission="view:admin-rutas">
      <PageHeader
        eyebrow="Vista Administrador · Prioridad 2"
        title="Administración de Rutas"
        description="Catálogo maestro de rutas de aprendizaje configuradas por academia y nivel."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <Notice tone="note" title="Modo de consulta estructural">
        La edición avanzada de rutas y creación dinámica de módulos se habilitará en la siguiente iteración del roadmap.
      </Notice>

      <Card
        className="mt-xl"
        eyebrow="Estructura curricular"
        title="Rutas registradas"
        action={<Layers aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[600px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Ruta / Nivel</th>
                <th className={TABLE.th}>Módulos incluidos</th>
                <th className={cn(TABLE.th, TABLE.num)}>Total</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {LEARNING_PATHS.map((path) => (
                <tr key={path.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{path.academyLabel}</td>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{path.title}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>
                    {path.modules.map((m) => m.title).join(" → ")}
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>{path.modules.length}</td>
                  <td className={TABLE.td}>
                    <Badge tone="ready">Activa</Badge>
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
