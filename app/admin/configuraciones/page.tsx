import { Settings } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Configuraciones · Administrador",
};

const SETTINGS_GROUPS = [
  {
    title: "Modo de Autenticación",
    description: "Selector temporal de perfil habilitado en TopBar para validación de Prioridad 1 (RFC-0019).",
    status: "Temporal / Pruebas",
  },
  {
    title: "Evaluadores IA",
    description: "Evaluador Comercial (/api/evaluate) y Evaluador ATC (/api/evaluate/atc) operando sin alteraciones.",
    status: "Activo",
  },
  {
    title: "Datos de Demostración",
    description: "Origen simulado en lib/mock/ hasta completar persistencia en base de datos.",
    status: "Simulado",
  },
];

export default function AdminConfiguracionesPage() {
  return (
    <RoleGuard permission="view:configuraciones">
      <PageHeader
        eyebrow="Vista Administrador · Administración"
        title="Configuraciones"
        description="Parámetros generales de operación de la plataforma ATENEA."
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
    </RoleGuard>
  );
}
