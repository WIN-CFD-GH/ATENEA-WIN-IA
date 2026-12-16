"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ClipboardCheck, ShieldCheck } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { cn } from "@/lib/utils";

interface ExamAssignmentRecord {
  id: string;
  auth_user_id: string;
  correo: string;
  academy: string;
  title: string;
  scenario_id: string | null;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  created_at: string;
  scheduled_at: string | null;
  due_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  overall_score: number | null;
  gpt_model: string | null;
  gpt_evaluation: {
    evaluation?: { criterionId?: string; score?: number; suggestion?: string }[];
    improvements?: string[];
    coachingSummary?: { summary?: string };
    outcome?: string;
  } | null;
  incident_reported: boolean;
  incident_reason: string | null;
  hostility_level: number;
  notes: string | null;
  advisor_full_name_snapshot: string | null;
}

const STATUS_META: Record<
  ExamAssignmentRecord["status"],
  { label: string; tone: "orange" | "progress" | "ready" | "neutral" }
> = {
  pending: { label: "Pendiente", tone: "orange" },
  in_progress: { label: "En curso", tone: "progress" },
  completed: { label: "Finalizada", tone: "ready" },
  cancelled: { label: "Cancelada", tone: "neutral" },
};

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("es-PE", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function scenarioHrefFor(academy: AcademySlug, scenarioId: string, examId: string): string {
  if (academy === "atc") {
    return `/entrenador-atc/sesion/${scenarioId}?modo=examen&examen=${encodeURIComponent(examId)}`;
  }
  return `/entrenador/sesion/${scenarioId}?modo=examen&examen=${encodeURIComponent(examId)}`;
}

export default function EvaluacionesPage() {
  const { role } = useRole();
  const filter = useAcademyFilter();
  const isStaff = role === "supervisor" || role === "administrador";

  const [assignments, setAssignments] = useState<ExamAssignmentRecord[]>([]);
  const [openAiConfigured, setOpenAiConfigured] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/evaluaciones/me", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          assignments?: ExamAssignmentRecord[];
          openAiConfigured?: boolean;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "No se pudieron cargar las evaluaciones desde Supabase.");
          return;
        }
        setAssignments(data.assignments ?? []);
        setOpenAiConfigured(Boolean(data.openAiConfigured));
        setError(null);
      })
      .catch(() => {
        if (active) setError("Error de conexión al consultar evaluaciones.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleExams = useMemo(() => {
    return assignments.filter((exam) => {
      const slug = normalizeAcademySlug(exam.academy) ?? "comercial";
      if (!filter.matchesAcademy(slug)) return false;
      if (!isStaff) {
        return exam.status === "pending" || exam.status === "in_progress";
      }
      return true;
    });
  }, [assignments, filter, isStaff]);

  const completedExams = useMemo(
    () => visibleExams.filter((e) => e.status === "completed"),
    [visibleExams],
  );
  const avgScore = useMemo(() => {
    const scored = completedExams.filter((e) => e.overall_score !== null);
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, cur) => acc + Number(cur.overall_score ?? 0), 0);
    return Math.round(sum / scored.length);
  }, [completedExams]);

  return (
    <>
      <PageHeader
        eyebrow="Modo Examen · Prioridad 7"
        title="Evaluaciones Oficiales"
        description={
          isStaff
            ? "Seguimiento de evaluaciones asignadas al equipo, resultados GPT, brechas de calidad y recomendaciones."
            : "Las evaluaciones oficiales solo aparecen cuando son asignadas por tu administrador o supervisor."
        }
        meta={
          <div className="flex flex-wrap items-center gap-xs">
            <Badge tone="orange">
              {role === "asesor" ? "Modo Asesor" : role === "supervisor" ? "Vista Supervisor" : "Administrador"}
            </Badge>
            <Badge tone={openAiConfigured ? "ready" : "note"}>
              <ShieldCheck aria-hidden="true" className="mr-1 inline size-3.5" />
              {openAiConfigured ? "Evaluador GPT activo" : "Evaluador GPT sin clave"}
            </Badge>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={role === "administrador" || filter.enabledAcademies.length > 1}
            />
            {role === "administrador" ? (
              <Link
                href="/admin/evaluaciones"
                className="inline-flex items-center rounded-lg bg-win-orange px-md py-2 text-sm font-medium text-white transition hover:bg-win-orange/90"
              >
                Administrar Evaluaciones
              </Link>
            ) : null}
          </div>
        }
      />

      {isStaff ? (
        <section
          aria-label="Resumen de evaluaciones del equipo"
          className="mt-lg grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[640px]:grid-cols-1"
        >
          <StatCard emphasis="hero" label="Evaluaciones visibles" value={`${visibleExams.length}`} detail="Asignaciones en tu alcance" />
          <StatCard
            label="Pendientes / En curso"
            value={`${visibleExams.filter((e) => e.status === "pending" || e.status === "in_progress").length}`}
            detail="Por completar"
          />
          <StatCard label="Finalizadas" value={`${completedExams.length}`} detail="Con resultado registrado" />
          <StatCard
            label="Promedio equipo"
            value={avgScore !== null ? `${avgScore}/100` : "—"}
            detail="Sobre evaluaciones finalizadas"
          />
        </section>
      ) : null}

      <div className="mt-xl space-y-xl">
        {loading ? (
          <Notice tone="note" title="Cargando evaluaciones">
            Consultando las evaluaciones asignadas en Supabase...
          </Notice>
        ) : error ? (
          <Notice tone="note" title="Error al cargar evaluaciones">
            {error}
          </Notice>
        ) : visibleExams.length === 0 ? (
          <Notice tone="note" title="Sin evaluaciones activadas">
            {isStaff
              ? "No hay evaluaciones registradas para tu equipo o filtros seleccionados."
              : "No tienes evaluaciones activadas actualmente."}
          </Notice>
        ) : !isStaff ? (
          <div className="grid grid-cols-2 gap-md max-[900px]:grid-cols-1">
            {visibleExams.map((exam) => {
              const academy = normalizeAcademySlug(exam.academy) ?? "comercial";
              const scenarioId = exam.scenario_id?.trim() ?? "";
              const statusMeta = STATUS_META[exam.status];
              const isBlockedByIncident = Boolean(exam.incident_reported);

              return (
                <Card
                  key={exam.id}
                  eyebrow={`${ACADEMY_LABEL_BY_ID[academy]} · Escenario: ${scenarioId || "Por definir"}`}
                  title={exam.title}
                  description={exam.notes ?? undefined}
                  action={<Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>}
                >
                  <div className="space-y-sm text-xs text-ink-muted">
                    <div>Asignada: {formatDateTime(exam.created_at)}</div>
                    {exam.due_at ? <div>Fecha límite: {formatDateTime(exam.due_at)}</div> : null}
                    {isBlockedByIncident ? (
                      <div className="flex items-start gap-xs rounded-lg border border-semantic-danger/30 bg-semantic-danger-soft/40 p-sm text-semantic-danger">
                        <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                        <span>
                          Incidencia técnica registrada ({exam.incident_reason ?? "sin detalle"}). Un administrador debe autorizar el reinicio.
                        </span>
                      </div>
                    ) : null}
                    {scenarioId && !isBlockedByIncident ? (
                      <div className="pt-xs">
                        <ButtonLink
                          href={scenarioHrefFor(academy, scenarioId, exam.id)}
                          size="sm"
                          icon={<ArrowRight aria-hidden="true" className="size-4" />}
                        >
                          Iniciar examen
                        </ButtonLink>
                      </div>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card
            eyebrow="Seguimiento de equipo"
            title="Evaluaciones, brechas de calidad y recomendaciones GPT"
            action={<ClipboardCheck aria-hidden="true" className="size-5 text-win-orange" />}
            flush
          >
            <div className={TABLE.wrap}>
              <table className={cn(TABLE.table, "min-w-[860px]")}>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th className={TABLE.th}>Asesor</th>
                    <th className={TABLE.th}>Evaluación / Escenario</th>
                    <th className={TABLE.th}>Academia</th>
                    <th className={cn(TABLE.th, TABLE.num)}>Resultado</th>
                    <th className={TABLE.th}>Estado</th>
                    <th className={TABLE.th}>Recomendaciones y brechas GPT</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleExams.map((exam) => {
                    const academy = normalizeAcademySlug(exam.academy) ?? "comercial";
                    const statusMeta = STATUS_META[exam.status];
                    const improvements = exam.gpt_evaluation?.improvements ?? [];
                    const summaryText = exam.gpt_evaluation?.coachingSummary?.summary;

                    return (
                      <tr key={exam.id} className={TABLE.row}>
                        <td className={cn(TABLE.td, "font-medium text-ink")}>
                          <div>{exam.advisor_full_name_snapshot ?? exam.correo}</div>
                          <div className="text-xs text-ink-muted">{exam.correo}</div>
                        </td>
                        <td className={TABLE.td}>
                          <div className="font-medium text-ink">{exam.title}</div>
                          <div className="text-xs text-ink-muted">
                            Escenario: {exam.scenario_id ?? "—"} · {formatDateTime(exam.created_at)}
                          </div>
                        </td>
                        <td className={TABLE.td}>{ACADEMY_LABEL_BY_ID[academy]}</td>
                        <td className={cn(TABLE.td, TABLE.num)}>
                          {exam.overall_score !== null ? (
                            <div>
                              <span className="font-semibold text-ink">{exam.overall_score}/100</span>
                              {exam.gpt_model ? (
                                <div className="text-[11px] text-ink-muted">{exam.gpt_model}</div>
                              ) : null}
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className={TABLE.td}>
                          <div className="flex flex-col gap-1">
                            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                            {exam.incident_reported ? (
                              <Badge tone="failed">Incidencia técnica</Badge>
                            ) : null}
                          </div>
                        </td>
                        <td className={cn(TABLE.td, "max-w-[320px] text-xs text-ink-muted")}>
                          {improvements.length > 0 ? (
                            <ul className="list-disc pl-md space-y-0.5">
                              {improvements.slice(0, 2).map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          ) : summaryText ? (
                            <p>{summaryText}</p>
                          ) : (
                            <span>Sin evaluación finalizada aún.</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
