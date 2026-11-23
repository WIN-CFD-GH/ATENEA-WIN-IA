import { ArrowRight, AudioLines, Drama, Lightbulb, UsersRound, type LucideIcon } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

type ModuleLink = {
  key: string;
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

/** The four entry points of the project, in the order a session usually follows. */
const MODULES: readonly ModuleLink[] = [
  {
    key: "calls",
    href: "/llamadas",
    eyebrow: "Cómo llamar mejor",
    title: "Análisis de llamadas",
    description: "Revisa cada llamada con su transcripción, la rúbrica comercial y la evidencia citada.",
    icon: AudioLines,
  },
  {
    key: "insights",
    href: "/llamadas/insights",
    eyebrow: "Cómo llamar mejor",
    title: "Insights de llamadas",
    description: "Objeciones frecuentes, motivos de pérdida y lo que distingue a las llamadas que cierran.",
    icon: Lightbulb,
  },
  {
    key: "trainer",
    href: "/entrenador",
    eyebrow: "Cómo llamar mejor",
    title: "Simulador de práctica",
    description: "Practica por voz con clientes simulados y recibe la evaluación con la misma rúbrica.",
    icon: Drama,
  },
  {
    key: "coaching",
    href: "/coaching",
    eyebrow: "Coaching",
    title: "Vista supervisor",
    description: "Sigue el avance del equipo y asigna prácticas según las brechas de cada asesor.",
    icon: UsersRound,
  },
];

export default function HomePage() {
  return (
    <>
      <PageHeader
        eyebrow="Roleplay WIN IA"
        title="Analiza tus llamadas y practica con roleplay de voz"
        description="Evalúa llamadas de venta con IA y entrena con clientes simulados usando la misma rúbrica comercial."
        actions={
          <ButtonLink href="/entrenador" icon={<Drama aria-hidden="true" className="size-4" />}>
            Abrir simulador
          </ButtonLink>
        }
      />

      <section aria-label="Módulos" className="grid grid-cols-2 gap-md max-[900px]:grid-cols-1">
        {MODULES.map((module) => {
          const Icon = module.icon;
          return (
            <Card
              key={module.key}
              eyebrow={module.eyebrow}
              title={module.title}
              description={module.description}
              action={<Icon aria-hidden="true" className="size-6 text-win-orange-deep" />}
            >
              <div>
                <ButtonLink href={module.href} variant="secondary" size="sm" icon={<ArrowRight aria-hidden="true" className="size-3.5" />}>
                  Abrir {module.title.toLowerCase()}
                </ButtonLink>
              </div>
            </Card>
          );
        })}
      </section>
    </>
  );
}
