import { ArrowRight, Award, CheckCircle2, Circle, Clock } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  computeAcademyProgress,
  type LearningModuleStatus,
} from "@/lib/domain/learning-paths";
import {
  ADVISOR_CERTIFICATIONS,
  LEARNING_PATHS,
} from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mi Ruta de Aprendizaje",
};

const MILESTONES: readonly (0 | 25 | 50 | 75 | 100)[] = [0, 25, 50, 75, 100];

const MODULE_STATUS_UI: Record<
  LearningModuleStatus,
  { label: string; tone: "ready" | "progress" | "neutral"; icon: typeof CheckCircle2 }
> = {
  completed: { label: "Completado", tone: "ready", icon: CheckCircle2 },
  in_progress: { label: "En curso", tone: "progress", icon: Clock },
  pending: { label: "Pendiente", tone: "neutral", icon: Circle },
};

export default function MiRutaPage() {
  const commercialProgress = computeAcademyProgress(
    "comercial",
    "Comercial",
    LEARNING_PATHS,
    ADVISOR_CERTIFICATIONS,
  );
  const atcProgress = computeAcademyProgress(
    "atc",
    "ATC",
    LEARNING_PATHS,
    ADVISOR_CERTIFICATIONS,
  );

  const summaries = [commercialProgress, atcProgress];
  const totalCompleted = summaries.reduce((sum, s) => sum + s.completedModules, 0);
  const totalPending = summaries.reduce((sum, s) => sum + s.pendingModules, 0);
  const totalCertifications = summaries.reduce((sum, s) => sum + s.obtainedCertifications, 0);

  return (
    <RoleGuard permission="view:mi-ruta">
      <PageHeader
        eyebrow="Mi Capacitación · Prioridad 2"
        title="Mi Ruta de Aprendizaje"
        description="Avanza paso a paso por los niveles de Academia Comercial y Academia ATC hasta obtener tus certificaciones oficiales."
        meta={<Badge tone="ready">Modo Asesor</Badge>}
        actions={
          <ButtonLink href="/mis-certificaciones" variant="secondary" size="sm" icon={<Award aria-hidden="true" className="size-4" />}>
            Ver Mis Certificaciones
          </ButtonLink>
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
            description={`${summary.completedModules} completados · ${summary.pendingModules} pendientes · ${summary.obtainedCertifications} certificación(es) obtenida(s)`}
            action={<Badge tone="orange">{summary.percent}% real</Badge>}
          >
            <div className="flex flex-col gap-sm">
              <Meter value={summary.milestonePercent} color="var(--win-yellow)" size="md" label={`Progreso ${summary.academyLabel}`} />
              <div className="flex items-center justify-between text-micro text-ink-muted">
                {MILESTONES.map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "font-medium",
                      summary.milestonePercent >= step ? "text-ink" : "text-ink-faint",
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

      <section aria-label="Niveles de aprendizaje" className="grid grid-cols-2 gap-xl pt-xl max-[1050px]:grid-cols-1">
        {LEARNING_PATHS.map((path) => {
          const completed = path.modules.filter((m) => m.status === "completed").length;
          return (
            <Card
              key={path.id}
              eyebrow={`Academia ${path.academyLabel} · ${path.level}`}
              title={path.title}
              description={path.description}
              action={
                <Badge tone={completed === path.modules.length ? "ready" : "note"}>
                  {completed}/{path.modules.length} módulos
                </Badge>
              }
            >
              <ol className="flex flex-col gap-sm">
                {path.modules.map((mod, idx) => {
                  const statusUi = MODULE_STATUS_UI[mod.status];
                  const Icon = statusUi.icon;
                  return (
                    <li
                      key={mod.id}
                      className="flex flex-wrap items-center justify-between gap-sm rounded-panel border border-line bg-white px-md py-sm"
                    >
                      <div className="flex min-w-0 items-start gap-sm">
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 size-4 shrink-0",
                            mod.status === "completed"
                              ? "text-tint-ready-ink"
                              : mod.status === "in_progress"
                                ? "text-win-orange"
                                : "text-ink-faint",
                          )}
                        />
                        <div className="min-w-0">
                          <p className="text-body font-medium text-ink">
                            {idx + 1}. {mod.title}
                            {mod.isCertificationGate ? " · Examen" : ""}
                          </p>
                          <p className="text-meta text-ink-muted">{mod.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-sm">
                        <Badge tone={statusUi.tone}>{statusUi.label}</Badge>
                        <ButtonLink
                          href={mod.href}
                          variant={mod.isCertificationGate ? "primary" : "secondary"}
                          size="sm"
                          icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                        >
                          {mod.isCertificationGate ? "Rendir examen" : "Practicar"}
                        </ButtonLink>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Card>
          );
        })}
      </section>
    </RoleGuard>
  );
}
