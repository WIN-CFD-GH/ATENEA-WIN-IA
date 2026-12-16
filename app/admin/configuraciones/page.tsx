import { CheckCircle2, Clock, Settings } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { CORPORATE_ACADEMIES } from "@/lib/domain/academies";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Configuraciones · Administrador",
};

const SETTINGS_GROUPS = [
  {
    title: "Autenticación Corporativa",
    description: "Inicio de sesión mediante Supabase Auth con identificación automática de rol y academia.",
    status: "Activo (Supabase Auth)",
  },
  {
    title: "Evaluadores IA",
    description: "Evaluador Comercial (/api/evaluate) y Evaluador ATC (/api/evaluate/atc) operando sobre rúbricas oficiales.",
    status: "Activo",
  },
  {
    title: "Academias Corporativas",
    description: "Estructura oficial de 5 academias con identificador único normalizado (atencion-tecnologica).",
    status: "5 estructuradas · 2 operativas",
  },
];

function CapabilityCell({ enabled }: { enabled: boolean }) {
  return enabled ? (
    <span className="inline-flex items-center gap-3xs text-meta font-medium text-ok-ink">
      <CheckCircle2 aria-hidden="true" className="size-4" /> Sí
    </span>
  ) : (
    <span className="inline-flex items-center gap-3xs text-meta text-ink-muted">
      <Clock aria-hidden="true" className="size-3.5" /> Pendiente
    </span>
  );
}

export default function AdminConfiguracionesPage() {
  return (
    <RoleGuard permission="view:configuraciones">
      <PageHeader
        eyebrow="Vista Administrador · Administración"
        title="Configuraciones y Academias"
        description="Parámetros generales de operación y estado oficial de las cinco academias corporativas de ATENEA."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <div className="grid grid-cols-3 gap-md max-[1000px]:grid-cols-1">
        {SETTINGS_GROUPS.map((item) => (
          <Card
            key={item.title}
            eyebrow="Parámetro"
            title={item.title}
            description={item.description}
            action={<Settings aria-hidden="true" className="size-5 text-win-orange-deep" />}
          >
            <Badge tone="neutral">{item.status}</Badge>
          </Card>
        ))}
      </div>

      <Card
        className="mt-xl"
        eyebrow="Prioridad 2 · Estructura corporativa"
        title="Catálogo oficial de Academias Corporativas (5)"
        description="Solo Comercial y ATC tienen simulador operativo. Fidelizaciones, Reclamos y Atención Tecnológica permanecen en preparación hasta cargar protocolos y rúbricas aprobadas."
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[820px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Identificador</th>
                <th className={TABLE.th}>Protocolos</th>
                <th className={TABLE.th}>Rúbrica</th>
                <th className={TABLE.th}>Escenarios</th>
                <th className={TABLE.th}>Personas IA</th>
                <th className={TABLE.th}>Voz / Eval.</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {CORPORATE_ACADEMIES.map((academy) => (
                <tr key={academy.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{academy.label}</td>
                  <td className={TABLE.td}>
                    <code className="text-micro text-ink-muted">{academy.id}</code>
                  </td>
                  <td className={TABLE.td}>
                    <CapabilityCell enabled={academy.hasProtocols} />
                  </td>
                  <td className={TABLE.td}>
                    <CapabilityCell enabled={academy.hasQualityRubric} />
                  </td>
                  <td className={TABLE.td}>
                    <CapabilityCell enabled={academy.hasScenarios} />
                  </td>
                  <td className={TABLE.td}>
                    <CapabilityCell enabled={academy.hasPersonas} />
                  </td>
                  <td className={TABLE.td}>
                    <CapabilityCell enabled={academy.hasVoiceAgents && academy.hasEvaluators} />
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone={academy.operational ? "ready" : "neutral"}>
                      {academy.statusLabel}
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
