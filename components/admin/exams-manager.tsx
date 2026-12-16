"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Ban, CheckCircle2, ClipboardList, PlusCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { CORPORATE_ACADEMIES, CORPORATE_ACADEMY_BY_ID, type AcademySlug } from "@/lib/domain/academies";
import { cn } from "@/lib/utils";

interface UserOption {
  id: string;
  auth_user_id: string;
  correo: string;
  nombres: string | null;
  apellidos: string | null;
  equipo: string | null;
  team_id: string | null;
  supervisor_auth_user_id: string | null;
  academia_principal: string | null;
}

interface TeamOption {
  id: string;
  name: string;
  academy: string | null;
}

interface ScenarioOption {
  id: string;
  title: string;
  academy: string;
}

interface ExamAssignmentAdminRow {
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
    improvements?: string[];
    coachingSummary?: { summary?: string };
    outcome?: string;
  } | null;
  incident_reported: boolean;
  incident_reason: string | null;
  hostility_level: number;
  advisor_full_name_snapshot: string | null;
  advisor_document_snapshot: string | null;
  team_id: string | null;
  supervisor_auth_user_id: string | null;
}

interface AdminSummary {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  incidents: number;
}

const STATUS_META: Record<
  ExamAssignmentAdminRow["status"],
  { label: string; tone: "orange" | "progress" | "ready" | "neutral" }
> = {
  pending: { label: "Pendiente", tone: "orange" },
  in_progress: { label: "Iniciado", tone: "progress" },
  completed: { label: "Finalizado", tone: "ready" },
  cancelled: { label: "Cancelado", tone: "neutral" },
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

export function ExamsManager() {
  const [academyFilter, setAcademyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [advisorFilter, setAdvisorFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [supervisorFilter, setSupervisorFilter] = useState("all");

  const [assignments, setAssignments] = useState<ExamAssignmentAdminRow[]>([]);
  const [advisors, setAdvisors] = useState<UserOption[]>([]);
  const [supervisors, setSupervisors] = useState<UserOption[]>([]);
  const [teams, setTeams] = useState<TeamOption[]>([]);
  const [scenarios, setScenarios] = useState<ScenarioOption[]>([]);
  const [summary, setSummary] = useState<AdminSummary>({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0,
    incidents: 0,
  });
  const [openAiConfigured, setOpenAiConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  // Formulario de asignación
  const [formAdvisorId, setFormAdvisorId] = useState("");
  const [formAcademy, setFormAcademy] = useState<AcademySlug>("atc");
  const [formScenarioId, setFormScenarioId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formScheduledAt, setFormScheduledAt] = useState("");
  const [formDueAt, setFormDueAt] = useState("");
  const [formHostility, setFormHostility] = useState("3");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  const buildUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (academyFilter !== "all") params.set("academy", academyFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (advisorFilter !== "all") params.set("advisorId", advisorFilter);
    if (teamFilter !== "all") params.set("teamId", teamFilter);
    if (supervisorFilter !== "all") params.set("supervisorId", supervisorFilter);
    const qs = params.toString();
    return qs ? `/api/admin/evaluaciones?${qs}` : "/api/admin/evaluaciones";
  }, [academyFilter, advisorFilter, statusFilter, supervisorFilter, teamFilter]);

  const reloadData = useCallback(async () => {
    const res = await fetch(buildUrl(), { cache: "no-store" });
    const data = (await res.json()) as {
      assignments?: ExamAssignmentAdminRow[];
      advisors?: UserOption[];
      supervisors?: UserOption[];
      teams?: TeamOption[];
      scenarios?: ScenarioOption[];
      summary?: AdminSummary;
      openAiConfigured?: boolean;
      error?: string;
    };
    if (!res.ok) {
      setFeedback({ tone: "err", text: data.error ?? "No se pudieron cargar las evaluaciones." });
      return;
    }
    setAssignments(data.assignments ?? []);
    setAdvisors(data.advisors ?? []);
    setSupervisors(data.supervisors ?? []);
    setTeams(data.teams ?? []);
    setScenarios(data.scenarios ?? []);
    if (data.summary) setSummary(data.summary);
    setOpenAiConfigured(Boolean(data.openAiConfigured));
  }, [buildUrl]);

  useEffect(() => {
    let active = true;
    fetch(buildUrl(), { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          assignments?: ExamAssignmentAdminRow[];
          advisors?: UserOption[];
          supervisors?: UserOption[];
          teams?: TeamOption[];
          scenarios?: ScenarioOption[];
          summary?: AdminSummary;
          openAiConfigured?: boolean;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setFeedback({ tone: "err", text: data.error ?? "Error consultando evaluaciones." });
          return;
        }
        setAssignments(data.assignments ?? []);
        setAdvisors(data.advisors ?? []);
        setSupervisors(data.supervisors ?? []);
        setTeams(data.teams ?? []);
        setScenarios(data.scenarios ?? []);
        if (data.summary) setSummary(data.summary);
        setOpenAiConfigured(Boolean(data.openAiConfigured));
      })
      .catch(() => {
        if (active) setFeedback({ tone: "err", text: "Error de conexión al cargar Modo Examen." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [buildUrl]);

  const scenariosForAcademy = useMemo(
    () => scenarios.filter((s) => s.academy === formAcademy),
    [formAcademy, scenarios],
  );

  const handleAssignExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAdvisorId || !formScenarioId || !formTitle.trim()) {
      setFeedback({
        tone: "err",
        text: "Selecciona un asesor, un escenario y escribe el nombre de la evaluación.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/evaluaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auth_user_id: formAdvisorId,
          academy: formAcademy,
          scenario_id: formScenarioId,
          title: formTitle.trim(),
          scheduled_at: formScheduledAt ? new Date(formScheduledAt).toISOString() : null,
          due_at: formDueAt ? new Date(formDueAt).toISOString() : null,
          hostility_level: Number(formHostility),
          notes: formNotes.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setFeedback({ tone: "err", text: data.error ?? "No se pudo asignar el examen." });
      } else {
        setFeedback({ tone: "ok", text: data.message ?? "Evaluación asignada correctamente." });
        setFormTitle("");
        setFormNotes("");
        await reloadData();
      }
    } catch {
      setFeedback({ tone: "err", text: "Error de conexión al asignar la evaluación." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRowAction = async (id: string, action: "cancel" | "authorize_restart") => {
    setBusyRowId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/evaluaciones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setFeedback({ tone: "err", text: data.error ?? "No se pudo ejecutar la acción." });
      } else {
        setFeedback({ tone: "ok", text: data.message ?? "Acción aplicada correctamente." });
        await reloadData();
      }
    } catch {
      setFeedback({ tone: "err", text: "Error de conexión al actualizar la evaluación." });
    } finally {
      setBusyRowId(null);
    }
  };

  return (
    <div className="space-y-xl">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <Badge tone={openAiConfigured ? "ready" : "failed"}>
          <ShieldCheck aria-hidden="true" className="mr-1 inline size-3.5" />
          {openAiConfigured
            ? "OPENAI_API_KEY activa en servidor · Evaluador GPT operativo"
            : "OPENAI_API_KEY no configurada en servidor"}
        </Badge>
      </div>

      {feedback ? (
        <Card
          className={
            feedback.tone === "ok"
              ? "border-semantic-success/30 bg-semantic-success-soft/40"
              : "border-semantic-danger/30 bg-semantic-danger-soft/40"
          }
        >
          <p
            className={cn(
              "text-sm font-medium",
              feedback.tone === "ok" ? "text-semantic-success" : "text-semantic-danger",
            )}
          >
            {feedback.text}
          </p>
        </Card>
      ) : null}

      <section
        aria-label="Resumen de exámenes"
        className="grid grid-cols-5 gap-md max-[1100px]:grid-cols-2 max-[640px]:grid-cols-1"
      >
        <StatCard emphasis="hero" label="Total exámenes" value={`${summary.total}`} detail="En public.exam_assignments" />
        <StatCard label="Pendientes" value={`${summary.pending}`} detail="Listos para iniciar" />
        <StatCard label="Iniciados" value={`${summary.inProgress}`} detail="En curso" />
        <StatCard label="Finalizados" value={`${summary.completed}`} detail="Con resultado GPT" />
        <StatCard label="Incidencias" value={`${summary.incidents}`} detail="Requieren autorización" />
      </section>

      <Card
        eyebrow="Nueva asignación"
        title="Asignar evaluación oficial en Modo Examen"
        action={<PlusCircle aria-hidden="true" className="size-5 text-win-orange" />}
      >
        <form onSubmit={handleAssignExam} className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Asesor
            <select
              value={formAdvisorId}
              onChange={(e) => setFormAdvisorId(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            >
              <option value="">Selecciona un asesor...</option>
              {advisors.map((a) => (
                <option key={a.auth_user_id} value={a.auth_user_id}>
                  {`${a.nombres ?? ""} ${a.apellidos ?? ""}`.trim() || a.correo} ({a.correo})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Academia
            <select
              value={formAcademy}
              onChange={(e) => {
                setFormAcademy(e.target.value as AcademySlug);
                setFormScenarioId("");
              }}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            >
              {CORPORATE_ACADEMIES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Escenario
            <select
              value={formScenarioId}
              onChange={(e) => setFormScenarioId(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            >
              <option value="">Selecciona un escenario...</option>
              {scenariosForAcademy.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Nombre de la evaluación
            <input
              type="text"
              placeholder="Ej. Examen Oficial ATC - Facturación"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Fecha de disponibilidad
            <input
              type="datetime-local"
              value={formScheduledAt}
              onChange={(e) => setFormScheduledAt(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Fecha límite
            <input
              type="datetime-local"
              value={formDueAt}
              onChange={(e) => setFormDueAt(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            Hostilidad inicial (1-7)
            <select
              value={formHostility}
              onChange={(e) => setFormHostility(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={String(n)}>
                  Nivel {n}
                </option>
              ))}
            </select>
          </label>

          <label className="col-span-2 flex flex-col gap-1 text-xs font-semibold text-ink-muted max-[900px]:col-span-1">
            Indicaciones (opcional)
            <input
              type="text"
              placeholder="Criterios u observaciones de la evaluación oficial..."
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="rounded-lg border border-line bg-surface-white px-sm py-2 text-sm font-normal text-ink"
            />
          </label>

          <div className="col-span-3 flex justify-end max-[900px]:col-span-1">
            <Button
              type="submit"
              disabled={submitting}
              icon={<CheckCircle2 aria-hidden="true" className="size-4" />}
            >
              {submitting ? "Asignando..." : "Asignar examen"}
            </Button>
          </div>
        </form>
      </Card>

      <Card
        eyebrow="Filtros y monitoreo"
        title="Historial y control de exámenes asignados"
        action={<ClipboardList aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className="flex flex-wrap items-center gap-sm border-b border-line p-md">
          <select
            aria-label="Filtrar por academia"
            value={academyFilter}
            onChange={(e) => setAcademyFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-xs text-ink"
          >
            <option value="all">Todas las academias</option>
            {CORPORATE_ACADEMIES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-xs text-ink"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendiente</option>
            <option value="in_progress">Iniciado</option>
            <option value="completed">Finalizado</option>
            <option value="cancelled">Cancelado</option>
          </select>

          <select
            aria-label="Filtrar por asesor"
            value={advisorFilter}
            onChange={(e) => setAdvisorFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-xs text-ink"
          >
            <option value="all">Todos los asesores</option>
            {advisors.map((a) => (
              <option key={a.auth_user_id} value={a.auth_user_id}>
                {`${a.nombres ?? ""} ${a.apellidos ?? ""}`.trim() || a.correo}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por equipo"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-xs text-ink"
          >
            <option value="all">Todos los equipos</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por supervisor"
            value={supervisorFilter}
            onChange={(e) => setSupervisorFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-xs text-ink"
          >
            <option value="all">Todos los supervisores</option>
            {supervisors.map((s) => (
              <option key={s.auth_user_id} value={s.auth_user_id}>
                {`${s.nombres ?? ""} ${s.apellidos ?? ""}`.trim() || s.correo}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-lg text-sm text-ink-muted">Cargando exámenes asignados...</div>
        ) : assignments.length === 0 ? (
          <div className="p-xl text-center text-sm text-ink-muted">
            No existen exámenes registrados para los filtros seleccionados.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[980px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Asesor (Identidad histórica)</th>
                  <th className={TABLE.th}>Evaluación / Escenario</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Inicio / Fin</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Calificación / GPT</th>
                  <th className={TABLE.th}>Estado / Incidencia</th>
                  <th className={TABLE.th}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((row) => {
                  const statusMeta = STATUS_META[row.status];
                  const academyLabel =
                    CORPORATE_ACADEMY_BY_ID[row.academy as AcademySlug]?.label ?? row.academy;
                  const canCancel = row.status === "pending" || row.status === "in_progress";
                  const canAuthorizeRestart =
                    row.incident_reported &&
                    (row.status === "pending" || row.status === "in_progress");

                  return (
                    <tr key={row.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>
                        <div>{row.advisor_full_name_snapshot ?? row.correo}</div>
                        <div className="text-xs text-ink-muted">
                          {row.advisor_document_snapshot ?? row.correo}
                        </div>
                      </td>
                      <td className={TABLE.td}>
                        <div className="font-medium text-ink">{row.title}</div>
                        <div className="text-xs text-ink-muted">Escenario: {row.scenario_id ?? "—"}</div>
                      </td>
                      <td className={TABLE.td}>{academyLabel}</td>
                      <td className={cn(TABLE.td, "text-xs text-ink-muted")}>
                        <div>Inicio: {formatDateTime(row.started_at)}</div>
                        <div>Fin: {formatDateTime(row.completed_at)}</div>
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {row.overall_score !== null ? (
                          <div>
                            <span className="font-semibold text-ink">{row.overall_score}/100</span>
                            <div className="text-[11px] text-ink-muted">{row.gpt_model ?? "GPT"}</div>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={TABLE.td}>
                        <div className="flex flex-col gap-1">
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                          {row.incident_reported ? (
                            <span className="text-xs text-semantic-danger">
                              Incidencia: {row.incident_reason ?? "Reportada"}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className={TABLE.td}>
                        <div className="flex flex-wrap gap-xs">
                          {canAuthorizeRestart ? (
                            <Button
                              variant="secondary"
                              disabled={busyRowId === row.id}
                              onClick={() => handleRowAction(row.id, "authorize_restart")}
                              icon={<RotateCcw aria-hidden="true" className="size-3.5" />}
                            >
                              Autorizar reinicio
                            </Button>
                          ) : null}
                          {canCancel ? (
                            <Button
                              variant="ghost"
                              disabled={busyRowId === row.id}
                              onClick={() => handleRowAction(row.id, "cancel")}
                              icon={<Ban aria-hidden="true" className="size-3.5 text-semantic-danger" />}
                            >
                              Cancelar
                            </Button>
                          ) : null}
                          {!canCancel && !canAuthorizeRestart ? (
                            <span className="text-xs text-ink-muted">—</span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
