import type { Metadata } from "next";

import { AcademyRoleShell } from "@/components/trainer/academy-role-shell";
import { ScenarioSelector } from "@/components/trainer/scenario-selector";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import {
  ATC_CLIENT_LEVELS,
  ATC_MANAGEMENT_SCENARIOS,
} from "@/lib/domain/atc-trainer";
import { getAtcSimulationScenarios } from "@/lib/domain/simulation-scenarios";

export const metadata: Metadata = {
  title: "Simulador ATC",
};

export default function AtcTrainerPage() {
  const atcScenarios = getAtcSimulationScenarios();

  const advisorView = (
    <>
      <PageHeader
        eyebrow="Academia ATC"
        title="Simulador ATC"
        description="Entrena llamadas de Atención al Cliente en escenarios reales de gestión."
        meta={<Badge tone="ready">{atcScenarios.length} escenarios disponibles</Badge>}
      />
      <ScenarioSelector
        academy="atc"
        eyebrow="Academia ATC · Modo Asesor"
        scenarios={atcScenarios}
      />
    </>
  );

  const staffView = (
    <>
      <PageHeader
        eyebrow="Pilar 2 · Cómo llamar mejor"
        title="Simulador ATC"
        description="Entrena llamadas de Atención al Cliente según el nivel de hostilidad del cliente y el tipo de gestión, aplicando los estándares de atención y calidad."
        meta={
          <>
            <Badge tone="note">ATC - Fase de Construcción</Badge>
            <Badge tone="neutral">{atcScenarios.length} escenarios simulables</Badge>
            <Badge tone="neutral">{ATC_CLIENT_LEVELS.length} niveles de cliente</Badge>
            <Badge tone="neutral">{ATC_MANAGEMENT_SCENARIOS.length} tipos de gestión</Badge>
          </>
        }
      />

      <Notice tone="note" title="Simulador ATC · Escenarios habilitados">
        Selecciona cualquiera de los escenarios disponibles para iniciar una sesión de práctica ATC.
      </Notice>

      <div className="pt-xl">
        <ScenarioSelector
          academy="atc"
          eyebrow="Academia ATC"
          scenarios={atcScenarios}
        />
      </div>

      <section aria-labelledby="nivel-cliente-title" className="flex flex-col gap-md pt-2xl">
        <div className="flex flex-wrap items-baseline justify-between gap-sm">
          <h2 id="nivel-cliente-title" className="text-h2">
            Nivel de Cliente
          </h2>
          <span className="text-meta text-ink-muted">
            Selección progresiva según nivel de hostilidad
          </span>
        </div>

        <div className="grid grid-cols-3 gap-lg max-[1280px]:grid-cols-2 max-[800px]:grid-cols-1">
          {ATC_CLIENT_LEVELS.map((client) => (
            <Card
              key={client.level}
              eyebrow="Hostilidad"
              title={client.label}
              action={<Badge tone={client.tone}>{client.badge}</Badge>}
            >
              <p className="text-body text-ink-muted">{client.description}</p>
              <p className="text-meta text-ink-muted">{client.focus}</p>
              <div className="pt-xs">
                <ButtonLink href="/entrenador-atc/sesion/facturacion" variant="secondary" size="sm">
                  Probar escenario
                </ButtonLink>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </>
  );

  return (
    <AcademyRoleShell
      academy="atc"
      advisorView={advisorView}
      staffView={staffView}
    />
  );
}
