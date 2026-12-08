import { Plug } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Integraciones · Administrador",
};

const INTEGRATIONS = [
  { name: "ElevenLabs Conversational AI", purpose: "Voz en tiempo real para simuladores Comercial y ATC", route: "/api/voice/*", status: "Configurado" },
  { name: "OpenRouter / LLM Evaluador", purpose: "Evaluación automática de transcripciones contra rúbrica", route: "/api/evaluate*", status: "Configurado" },
  { name: "OpenAI Coach en Vivo", purpose: "Sugerencias contextuales durante la llamada", route: "/api/coach*", status: "Configurado" },
  { name: "LiveKit Client", purpose: "Transporte WebRTC para sesiones de voz", route: "SDK cliente", status: "Integrado" },
];

export default function AdminIntegracionesPage() {
  return (
    <RoleGuard permission="view:integraciones">
      <PageHeader
        eyebrow="Vista Administrador · Administración"
        title="Integraciones"
        description="Servicios externos conectados a la plataforma ATENEA."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <Card
        eyebrow="Conectores"
        title="Servicios activos"
        action={<Plug aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[540px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Servicio</th>
                <th className={TABLE.th}>Función</th>
                <th className={TABLE.th}>Endpoint / Capa</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {INTEGRATIONS.map((item) => (
                <tr key={item.name} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{item.name}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>{item.purpose}</td>
                  <td className={cn(TABLE.td, "font-mono text-meta text-ink-muted")}>{item.route}</td>
                  <td className={TABLE.td}>
                    <Badge tone="ready">{item.status}</Badge>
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
