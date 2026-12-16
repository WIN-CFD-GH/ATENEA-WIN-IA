"use client";

import { ArrowRight, CheckCircle2, Circle, Clock, Layers } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getCorporateAcademyInfo } from "@/lib/domain/academies";
import type { LearningModuleStatus } from "@/lib/domain/learning-paths";
import type { LearningPathAssignmentView } from "@/lib/learning/paths-types";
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

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MiRutaPage() {
  const filter = useAcademyFilter();
  const [assignments, setAssignments] = useState<LearningPathAssignmentView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/learning-paths/me", { cache: "no-store" });
      const json = (await res.json()) as {
        assignments?: LearningPathAssignmentView[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "No se pudieron cargar tus rutas de aprendizaje.");
        return;
      }
      setAssignments(json.assignments ?? []);
    } catch {
      setError("Error de red al consultar tus rutas de aprendizaje.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/learning-paths/me", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as {
          assignments?: LearningPathAssignmentView[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(json.error ?? "No se pudieron cargar tus rutas de aprendizaje.");
          return;
        }
        setAssignments(json.assignments ?? []);
      })
      .catch(() => {
        if (active) setError("Error de red al consultar tus rutas de aprendizaje.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleModuleStatus(
    assignmentId: string,
    moduleId: string,
    status: LearningModuleStatus,
  ) {
    const key = `${assignmentId}:${moduleId}`;
    setUpdatingKey(key);
    setError(null);
    try {
      const res = await fetch("/api/learning-paths/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId, moduleId, status }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo actualizar el progreso del módulo.");
        return;
      }
      await loadAssignments();
    } catch {
      setError("Error de red al guardar tu progreso.");
    } finally {
      setUpdatingKey(null);
    }
  }

  const visibleAssignments = useMemo(
    () => assignments.filter((a) => filter.matchesAcademy(a.academy)),
    [assignments, filter],
  );

  const preparingAcademies = filter.enabledAcademies
    .map(getCorporateAcademyInfo)
    .filter((info) => !info.operational);

  const totalCompleted = visibleAssignments.reduce((sum, a) => sum + a.completed_count, 0);
  const totalModules = visibleAssignments.reduce((sum, a) => sum + a.total_count, 0);
  const totalPending = Math.max(0, totalModules - totalCompleted);
  const globalPercent =
    totalModules > 0 ? Math.round((totalCompleted / totalModules) * 100) : 0;

  return (
    <RoleGuard permission="view:mi-ruta">
      <PageHeader
        eyebrow="Mi Capacitación · Rutas Reales"
        title="Mi Ruta de Aprendizaje"
        description="Consulta únicamente tus rutas asignadas, registra el avance de tus módulos y visualiza tu progreso real."
        meta={<Badge tone="ready">Progreso en Supabase</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
          </div>
        }
      />

      {error ? (
        <Notice tone="note" title="No se pudo actualizar">
          {error}
        </Notice>
      ) : null}

      {preparingAcademies.length > 0 ? (
        <Notice tone="note" title="Academia en preparación">
          {preparingAcademies.map((a) => a.label).join(", ")}{" "}
          aún se encuentra en preparación y no cuenta con actividades ni rutas habilitadas.
        </Notice>
      ) : null}

      <section aria-label="Resumen de avance" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard
          emphasis="hero"
          label="Progreso general"
          value={`${globalPercent}%`}
          detail={`${totalCompleted} de ${totalModules} actividades completadas`}
        />
        <StatCard
          label="Rutas asignadas"
          value={`${visibleAssignments.length}`}
          detail="Activas en tu academia"
        />
        <StatCard
          label="Actividades pendientes"
          value={`${totalPending}`}
          detail="Módulos por completar"
        />
      </section>

      {loading ? (
        <Card className="mt-xl" eyebrow="Cargando" title="Consultando rutas asignadas...">
          <p className="text-meta text-ink-muted">Obteniendo tus rutas y módulos desde Supabase.</p>
        </Card>
      ) : visibleAssignments.length === 0 ? (
        <Card
          className="mt-xl"
          eyebrow="Sin asignaciones"
          title="No tienes rutas de aprendizaje asignadas actualmente."
          description="Consulta con tu supervisor o administrador para que te asignen una ruta en tu academia."
          action={<Layers aria-hidden="true" className="size-5 text-ink-muted" />}
        >
          <p className="text-meta text-ink-muted">
            Cuando recibas una ruta oficial, podrás ver tus módulos disponibles, pendientes y completar cada actividad aquí.
          </p>
        </Card>
      ) : (
        <div className="mt-xl flex flex-col gap-xl">
          {visibleAssignments.map((assignment) => {
            const pct = assignment.progress_percent;
            return (
              <Card
                key={assignment.id}
                eyebrow={`${assignment.academy_label} · ${assignment.path_level}`}
                title={assignment.path_title}
                description={assignment.path_description}
                action={
                  <Badge tone={assignment.status === "completed" ? "ready" : "progress"}>
                    {assignment.completed_count}/{assignment.total_count} · {pct}%
                  </Badge>
                }
              >
                <div className="flex flex-col gap-md">
                  <div>
                    <div className="flex items-center justify-between text-meta">
                      <span className="font-medium text-ink">
                        Avance real ({assignment.completed_count} de {assignment.total_count} actividades)
                      </span>
                      <span className="font-semibold text-ink">{pct}%</span>
                    </div>
                    <div className="mt-xs">
                      <Meter value={pct} color="var(--win-orange)" />
                    </div>
                    <div className="mt-xs flex justify-between text-micro text-ink-muted">
                      {MILESTONES.map((m) => (
                        <span key={m} className={cn(pct >= m && "font-semibold text-ink")}>
                          {m}%
                        </span>
                      ))}
                    </div>
                  </div>

                  {assignment.notes || assignment.due_at || assignment.completed_at ? (
                    <div className="flex flex-wrap gap-md text-micro text-ink-muted">
                      {assignment.due_at ? (
                        <span>Fecha límite: {formatDate(assignment.due_at)}</span>
                      ) : null}
                      {assignment.completed_at ? (
                        <span className="font-medium text-ok-ink">
                          Ruta completada el {formatDate(assignment.completed_at)}
                        </span>
                      ) : null}
                      {assignment.notes ? <span>Nota: {assignment.notes}</span> : null}
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 gap-md max-[900px]:grid-cols-1">
                    {assignment.modules.map((mod, idx) => {
                      const ui = MODULE_STATUS_UI[mod.status];
                      const StatusIcon = ui.icon;
                      const busy = updatingKey === `${assignment.id}:${mod.id}`;
                      return (
                        <div
                          key={mod.id}
                          className="flex flex-col justify-between gap-sm rounded-card border border-line bg-surface-muted p-lg"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-sm">
                              <span className="text-micro font-semibold uppercase tracking-eyebrow text-ink-muted">
                                Módulo {idx + 1}
                              </span>
                              <Badge tone={ui.tone}>
                                <StatusIcon aria-hidden="true" className="mr-3xs inline size-3" />
                                {ui.label}
                              </Badge>
                            </div>
                            <h3 className="mt-xs font-display text-body font-semibold text-ink">
                              {mod.title}
                            </h3>
                            <p className="mt-3xs text-meta text-ink-muted">{mod.description}</p>
                            {mod.completedAt ? (
                              <p className="mt-xs text-micro text-ok-ink">
                                Finalizado el {formatDate(mod.completedAt)}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-xs pt-xs">
                            <div className="flex flex-wrap gap-3xs">
                              {mod.status !== "completed" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="primary"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleModuleStatus(assignment.id, mod.id, "completed")
                                  }
                                >
                                  {busy ? "Guardando..." : "Marcar completado"}
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleModuleStatus(assignment.id, mod.id, "in_progress")
                                  }
                                >
                                  Reabrir módulo
                                </Button>
                              )}
                              {mod.status === "pending" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleModuleStatus(assignment.id, mod.id, "in_progress")
                                  }
                                >
                                  Iniciar
                                </Button>
                              ) : null}
                            </div>

                            <ButtonLink
                              href={mod.href}
                              variant="ghost"
                              size="sm"
                              icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                            >
                              {mod.isCertificationGate ? "Ir a examen" : "Practicar"}
                            </ButtonLink>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </RoleGuard>
  );
}
