"use client";

import { ArrowRight, Award, CheckCircle2, Circle, Clock } from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import type { AcademySlug } from "@/lib/domain/academies";
import {
  computeAcademyProgress,
  type AcademyId,
  type LearningModuleStatus,
} from "@/lib/domain/learning-paths";
import {
  ADVISOR_CERTIFICATIONS,
  LEARNING_PATHS,
} from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

const MILESTONES: readonly (0 | 25 | 50 | 75 | 100)[] = [0, 25, 50, 75, 100];

const MODULE_STATUS_UI: Record<
  LearningModuleStatus,
  { label: string; tone: "ready" | "progress" | "neutral"; icon: typeof CheckCircle2 }
> = {
  completed: { label: "Completado", tone: "ready", icon: CheckCircle2 },
  in_progress: { label: "En curso", tone: "progress", icon: Clock },
  pending: { label: "Pendiente", tone: "neutral", icon: Circle },
};

const toAcademySlug = (academy: AcademyId): AcademySlug =>
  academy === "at" ? "atencion-tecnologica" : academy;

export default function MiRutaPage() {
  const filter = useAcademyFilter();

  const visiblePaths = LEARNING_PATHS.filter((path) => filter.matchesAcademy(toAcademySlug(path.academy)));
  const visibleCerts = ADVISOR_CERTIFICATIONS.filter((cert) => filter.matchesAcademy(toAcademySlug(cert.academy)));

  const summaries = (["comercial", "atc"] as const)
    .filter((ac) => filter.matchesAcademy(ac))
    .map((ac) =>
      computeAcademyProgress(
        ac,
        ac === "comercial" ? "Comercial" : "ATC",
        visiblePaths,
        visibleCerts,
      ),
    );

  const totalCompleted = summaries.reduce((sum, s) => sum + s.completedModules, 0);
  const totalPending = summaries.reduce((sum, s) => sum + s.pendingModules, 0);
  const totalCertifications = summaries.reduce((sum, s) => sum + s.obtainedCertifications, 0);

  return (
    <RoleGuard permission="view:mi-ruta">
      <PageHeader
        eyebrow="Mi Capacitación · Segregación por Academia"
        title="Mi Ruta de Aprendizaje"
        description="Avanza paso a paso por los niveles de tu academia hasta obtener tus certificaciones oficiales."
        meta={<Badge tone="ready">Modo Asesor</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
            <ButtonLink href="/mis-certificaciones" variant="secondary" size="sm" icon={<Award aria-hidden="true" className="size-4" />}>
              Ver Mis Certificaciones
            </ButtonLink>
          </div>
        }
      />

      <section aria-label="Resumen general de aprendizaje" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard emphasis="hero" label="Módulos completados" value={`${totalCompleted}`} detail={`De ${totalCompleted + totalPending} módulos en ruta`} />
        <StatCard label="Módulos pendientes" value={`${totalPending}`} detail="Incluye evaluaciones de certificación" />
        <StatCard label="Certificaciones obtenidas" value={`${totalCertifications}`} detail="Aprobadas en Modo Examen" />
      </section>

      <section aria-label="Progreso visual por academia" className="grid grid-cols-2 gap-lg pt-xl max-[960px]:grid-cols-1">
        {summaries.map((summary) => (
          <Card
            key={summary.academy}
            eyebrow={`Academia ${summary.academyLabel}`}
            title={`Progreso ${summary.academyLabel}: ${summary.milestonePercent}%`}
            description={`${summary.completedModules} de ${summary.totalModules} módulos completados · ${summary.obtainedCertifications} certificaciones aprobadas`}
          >
            <div className="flex flex-col gap-sm">
              <Meter value={summary.milestonePercent} color="var(--win-orange)" />
              <div className="flex items-center justify-between text-micro text-ink-muted">
                {MILESTONES.map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "font-medium",
                      summary.milestonePercent >= step ? "text-win-orange-deep" : "text-ink-muted",
                    )}
                  >
                    {step}%
                  </span>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </section>

      <section aria-label="Detalle de rutas" className="flex flex-col gap-xl pt-2xl">
        {visiblePaths.map((path) => (
          <Card
            key={path.id}
            eyebrow={`Academia ${path.academyLabel}`}
            title={path.title}
            description={path.description}
          >
            <ul className="flex flex-col gap-sm">
              {path.modules.map((mod) => {
                const statusUi = MODULE_STATUS_UI[mod.status];
                const Icon = statusUi.icon;
                return (
                  <li
                    key={mod.id}
                    className="flex flex-wrap items-center justify-between gap-sm rounded-md border border-line bg-surface-muted px-md py-sm"
                  >
                    <div className="flex items-center gap-sm">
                      <Icon aria-hidden="true" className="size-4 text-win-orange" />
                      <div>
                        <p className="text-body font-medium text-ink">{mod.title}</p>
                        <p className="text-meta text-ink-muted">{mod.isCertificationGate ? "Evaluación oficial (Modo Examen)" : "Módulo de práctica"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-sm">
                      <Badge tone={statusUi.tone}>{statusUi.label}</Badge>
                      <ButtonLink href={mod.href} size="sm" variant="secondary" icon={<ArrowRight aria-hidden="true" className="size-3.5" />}>
                        Abrir
                      </ButtonLink>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </section>
    </RoleGuard>
  );
}
