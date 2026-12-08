"use client";

import { ArrowRight, Award, CheckCircle2, Circle, Clock } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import {
  AcademyFilter,
  useAccessibleAcademies,
} from "@/components/shared/academy-filter";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import type { AcademyId } from "@/lib/auth/academies";
import {
  computeAcademyProgress,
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

export function MiRutaView() {
  const { role, examAssignments } = useRole();
  const {
    accessibleAcademies,
    selectedAcademy,
    setSelectedAcademy,
    matchesAcademy,
  } = useAccessibleAcademies(["comercial", "atc"]);

  const allSummaries = [
    computeAcademyProgress(
      "comercial",
      "Comercial",
      LEARNING_PATHS,
      ADVISOR_CERTIFICATIONS,
    ),
    computeAcademyProgress(
      "atc",
      "ATC",
      LEARNING_PATHS,
      ADVISOR_CERTIFICATIONS,
    ),
  ];

  const summaries = allSummaries.filter((s) => matchesAcademy(s.academy));
  const visiblePaths = LEARNING_PATHS.filter((path) => matchesAcademy(path.academy));

  const totalCompleted = summaries.reduce((sum, s) => sum + s.completedModules, 0);
  const totalPending = summaries.reduce((sum, s) => sum + s.pendingModules, 0);
  const totalCertifications = summaries.reduce(
    (sum, s) => sum + s.obtainedCertifications,
    0,
  );

  const hasActiveExamForAcademy = (academy: AcademyId) =>
    examAssignments.some(
      (exam) =>
        exam.academy === academy &&
        (exam.status === "pending" || exam.status === "in_progress"),
    );

  return (
    <>
      <PageHeader
        eyebrow="Mi Capacitación · Prioridad 2"
        title="Mi Ruta de Aprendizaje"
        description="Avanza paso a paso por los niveles de tu academia hasta obtener tus certificaciones oficiales."
        meta={<Badge tone="ready">Modo Asesor</Badge>}
        actions={
          <ButtonLink
            href="/mis-certificaciones"
            variant="secondary"
            size="sm"
            icon={<Award aria-hidden="true" className="size-4" />}
          >
            Ver Mis Certificaciones
          </ButtonLink>
        }
      />

      <AcademyFilter
        academies={accessibleAcademies}
        value={selectedAcademy}
        onChange={setSelectedAcademy}
        className="mb-lg"
      />

      <section
        aria-label="Resumen general de aprendizaje"
        className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1"
      >
        <StatCard
          emphasis="hero"
          label="Módulos completados"
          value={`${totalCompleted}`}
          detail={`De ${totalCompleted + totalPending} módulos en ruta`}
        />
        <StatCard
          label="Módulos pendientes"
          value={`${totalPending}`}
          detail="Incluye evaluaciones de certificación"
        />
        <StatCard
          label="Certificaciones obtenidas"
          value={`${totalCertifications}`}
          detail="Aprobadas en Modo Examen"
        />
      </section>

      <section
        aria-label="Progreso visual por academia"
        className={cn(
          "grid gap-lg pt-xl max-[960px]:grid-cols-1",
          summaries.length > 1 ? "grid-cols-2" : "grid-cols-1",
        )}
      >
        {summaries.map((summary) => (
          <Card
            key={summary.academy}
            eyebrow={`Academia ${summary.academyLabel}`}
            title={`Progreso ${summary.academyLabel}: ${summary.milestonePercent}%`}
            description={`${summary.completedModules} completados · ${summary.pendingModules} pendientes · ${summary.obtainedCertifications} certificación(es) obtenida(s)`}
            action={<Badge tone="orange">{summary.percent}% real</Badge>}
          >
            <div className="flex flex-col gap-sm">
              <Meter
                value={summary.milestonePercent}
                color="var(--win-yellow)"
                size="md"
                label={`Progreso ${summary.academyLabel}`}
              />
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

      <section
        aria-label="Niveles de aprendizaje"
        className="grid grid-cols-2 gap-xl pt-xl max-[1050px]:grid-cols-1"
      >
        {visiblePaths.map((path) => {
          const completed = path.modules.filter((m) => m.status === "completed").length;
          const canRenderExam =
            role !== "asesor" || hasActiveExamForAcademy(path.academy);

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
                  const examLocked = mod.isCertificationGate && !canRenderExam;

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
                        {examLocked ? (
                          <Badge tone="neutral">Requiere activación</Badge>
                        ) : (
                          <ButtonLink
                            href={mod.href}
                            variant={mod.isCertificationGate ? "primary" : "secondary"}
                            size="sm"
                            icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                          >
                            {mod.isCertificationGate ? "Rendir examen" : "Practicar"}
                          </ButtonLink>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Card>
          );
        })}
      </section>
    </>
  );
}
