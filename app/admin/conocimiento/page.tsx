import { BookOpen } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Repositorio de Conocimiento · Administrador",
};

const KNOWLEDGE_AREAS = [
  { path: "conocimiento/atc/protocolos", items: "PROTOCOLO_ATC_V01.pdf.pdf", count: 1, status: "Cargado" },
  { path: "conocimiento/atc/calidad", items: "PAUTA_CALIDAD_ATC_V01.xlsx", count: 1, status: "Cargado" },
  { path: "conocimiento/atc/manuales-procesos", items: "Manuales operativos por subcarpeta + INDICE_PROCESOS_ATC.md", count: 36, status: "Organizado" },
  { path: "conocimiento/atc/llamadas", items: "Audios reales LLAMADA_ATC_001.wav – 021.wav", count: 21, status: "Pendiente transcripción" },
  { path: "conocimiento/atc/transcripciones", items: "Carpeta preparada para transcripciones", count: 0, status: "Vacía" },
  { path: "conocimiento/comercial", items: "Carpeta preparada para documentación comercial", count: 0, status: "Vacía" },
  { path: "conocimiento/_plantillas", items: "plantilla-calidad.md, plantilla-escenario.md, plantilla-protocolo.md", count: 3, status: "Disponible" },
];

export default function AdminConocimientoPage() {
  return (
    <RoleGuard permission="view:repositorio-conocimiento">
      <PageHeader
        eyebrow="Vista Administrador · Contenido y Calidad"
        title="Repositorio de Conocimiento"
        description="Inventario estructurado de activos documentales dentro de conocimiento/."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <Notice tone="note" title="Base documental protegida">
        El repositorio en disco no ha sido alterado. La ingesta vectorial (RAG) corresponde a una fase posterior del roadmap.
      </Notice>

      <Card
        className="mt-xl"
        eyebrow="Estructura corporativa"
        title="Áreas de conocimiento"
        action={<BookOpen aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[600px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Ruta</th>
                <th className={TABLE.th}>Contenido</th>
                <th className={cn(TABLE.th, TABLE.num)}>Archivos</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {KNOWLEDGE_AREAS.map((area) => (
                <tr key={area.path} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-mono text-meta text-ink")}>{area.path}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>{area.items}</td>
                  <td className={cn(TABLE.td, TABLE.num)}>{area.count}</td>
                  <td className={TABLE.td}>
                    <Badge tone={area.count > 0 ? "ready" : "neutral"}>{area.status}</Badge>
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
