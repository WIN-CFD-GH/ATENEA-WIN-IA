import { FileText } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Protocolos · Administrador",
};

const PROTOCOLS = [
  {
    code: "PROTOCOLO_ATC_V01",
    name: "Diagrama de Protocolo de Atención ATC Voz (V.02)",
    path: "conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf",
    pages: "93 páginas",
    status: "Vigente",
  },
  {
    code: "PROTOCOLO_COMERCIAL",
    name: "Lineamientos Comerciales WIN (7 criterios)",
    path: "lib/domain/rubric.ts",
    pages: "Integrado en rúbrica",
    status: "Operativo",
  },
];

export default function AdminProtocolosPage() {
  return (
    <RoleGuard permission="view:protocolos">
      <PageHeader
        eyebrow="Vista Administrador · Contenido y Calidad"
        title="Protocolos"
        description="Catálogo de protocolos oficiales cargados en el repositorio corporativo de ATENEA."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <Notice tone="note" title="Integridad documental">
        Los documentos fuente en <code>conocimiento/</code> permanecen intactos y visibles únicamente para perfiles autorizados.
      </Notice>

      <Card
        className="mt-xl"
        eyebrow="Documentos oficiales"
        title="Protocolos registrados"
        action={<FileText aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[560px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Código</th>
                <th className={TABLE.th}>Protocolo</th>
                <th className={TABLE.th}>Ubicación</th>
                <th className={TABLE.th}>Alcance</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {PROTOCOLS.map((protocol) => (
                <tr key={protocol.code} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-mono text-meta text-ink")}>{protocol.code}</td>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{protocol.name}</td>
                  <td className={cn(TABLE.td, "font-mono text-meta text-ink-muted")}>{protocol.path}</td>
                  <td className={TABLE.td}>{protocol.pages}</td>
                  <td className={TABLE.td}>
                    <Badge tone="ready">{protocol.status}</Badge>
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
