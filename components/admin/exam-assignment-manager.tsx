"use client";

import { ClipboardPlus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import type { ExamAdvisorUser } from "@/app/api/exams/route";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { TABLE } from "@/components/ui/table";
import {
  ACADEMY_LABELS,
  type AcademyId,
  type ExamAssignmentItem,
  type ExamAssignmentStatus,
} from "@/lib/auth/academies";
import { ATC_SCENARIOS } from "@/lib/mock/atc-trainer";
import { PERSONAS } from "@/lib/mock/trainer";
import { cn } from "@/lib/utils";

type ExamAcademyOption = AcademyId;

const EXAM_ACADEMIES: readonly { id: ExamAcademyOption; label: string }[] = [
  { id: "comercial", label: "Comercial" },
  { id: "atc", label: "ATC" },
  { id: "fidelizaciones", label: "Fidelizaciones" },
  { id: "reclamos", label: "Reclamos" },
  { id: "atencion-tecnologica", label: "Atención Tecnológica" },
];

const HOSTILITY_LEVELS: readonly { level: number; label: string }[] = [
  { level: 1, label: "1 · Muy amable / Receptivo" },
  { level: 2, label: "2 · Cordial / Colaborador" },
  { level: 3, label: "3 · Neutral / Estándar" },
  { level: 4, label: "4 · Escéptico / Exigente" },
  { level: 5, label: "5 · Molesto / Impaciente" },
  { level: 6, label: "6 · Hostil / Confrontacional" },
  { level: 7, label: "7 · Crítico / Amenaza de baja" },
];

const STATUS_META: Record<ExamAssignmentStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Pendiente", tone: "note" },
  in_progress: { label: "En progreso", tone: "progress" },
  completed: { label: "Completado", tone: "ready" },
  cancelled: { label: "Cancelado", tone: "neutral" },
};

const INPUT_CLASS =
  "h-(--control-sm) w-full rounded-input border border-line-strong bg-white/90 px-md text-label text-ink " +
  "placeholder:text-ink-muted focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]";

const MANUAL_ADVISOR_VALUE = "__manual__";

function formatAdvisorName(user: ExamAdvisorUser): string {
  const fullName = [user.nombres, user.apellidos].filter(Boolean).join(" ").trim();
  return fullName ? `${fullName} (${user.correo})` : user.correo;
}

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ExamAssignmentManager({ className }: { className?: string }) {
  const [exams, setExams] = useState<ExamAssignmentItem[]>([]);
  const [users, setUsers] = useState<ExamAdvisorUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedAdvisorKey, setSelectedAdvisorKey] = useState<string>(MANUAL_ADVISOR_VALUE);
  const [manualCorreo, setManualCorreo] = useState("");
  const [academy, setAcademy] = useState<ExamAcademyOption>("comercial");
  const [title, setTitle] = useState("");
  const [scenarioId, setScenarioId] = useState("");
  const [personaId, setPersonaId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [hostilityLevel, setHostilityLevel] = useState<number>(3);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const userByAuthId = useMemo(() => {
    const map = new Map<string, ExamAdvisorUser>();
    for (const u of users) {
      if (u.auth_user_id) map.set(u.auth_user_id, u);
    }
    return map;
  }, [users]);

  const userByCorreo = useMemo(() => {
    const map = new Map<string, ExamAdvisorUser>();
    for (const u of users) {
      map.set(u.correo.toLowerCase(), u);
    }
    return map;
  }, [users]);

  const personaNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of PERSONAS) {
      map.set(p.id, `${p.name} · ${p.archetype}`);
    }
    return map;
  }, []);

  const scenarioTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of ATC_SCENARIOS) {
      map.set(s.id, s.title);
    }
    return map;
  }, []);

  const applyExamPayload = useCallback(
    (data: { exams?: ExamAssignmentItem[]; users?: ExamAdvisorUser[] }) => {
      const fetchedUsers = Array.isArray(data.users) ? data.users : [];
      setExams(Array.isArray(data.exams) ? data.exams : []);
      setUsers(fetchedUsers);

      setSelectedAdvisorKey((prev) => {
        if (prev !== MANUAL_ADVISOR_VALUE) return prev;
        const first = fetchedUsers[0];
        if (!first) return MANUAL_ADVISOR_VALUE;
        return first.auth_user_id || first.correo;
      });
    },
    [],
  );

  const loadExams = useCallback(async () => {
    setRefreshing(true);
    setLoadError(null);

    try {
      const res = await fetch("/api/exams?includeUsers=1", { cache: "no-store" });
      const data = (await res.json()) as {
        exams?: ExamAssignmentItem[];
        users?: ExamAdvisorUser[];
        error?: string;
      };

      if (!res.ok) {
        setLoadError(data.error ?? "No se pudieron cargar las evaluaciones.");
        return;
      }

      applyExamPayload(data);
    } catch {
      setLoadError("Error de conexión al consultar las evaluaciones asignadas.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [applyExamPayload]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/exams?includeUsers=1", { cache: "no-store" });
        const data = (await res.json()) as {
          exams?: ExamAssignmentItem[];
          users?: ExamAdvisorUser[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(data.error ?? "No se pudieron cargar las evaluaciones.");
        } else {
          applyExamPayload(data);
        }
      } catch {
        if (!cancelled) {
          setLoadError("Error de conexión al consultar las evaluaciones asignadas.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyExamPayload]);

  function handleAdvisorChange(nextKey: string) {
    setSelectedAdvisorKey(nextKey);
    setSubmitError(null);
    setSubmitSuccess(null);

    if (nextKey === MANUAL_ADVISOR_VALUE) return;
    const matched = users.find(
      (u) => (u.auth_user_id && u.auth_user_id === nextKey) || u.correo === nextKey,
    );
    if (
      matched?.academia_principal === "comercial" ||
      matched?.academia_principal === "atc"
    ) {
      setAcademy(matched.academia_principal);
      setScenarioId("");
      setPersonaId("");
    }
  }

  function handleAcademyChange(nextAcademy: ExamAcademyOption) {
    setAcademy(nextAcademy);
    setScenarioId("");
    setPersonaId("");
    setSubmitError(null);
    setSubmitSuccess(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    const selectedUser =
      selectedAdvisorKey !== MANUAL_ADVISOR_VALUE
        ? users.find(
            (u) =>
              (u.auth_user_id && u.auth_user_id === selectedAdvisorKey) ||
              u.correo === selectedAdvisorKey,
          )
        : undefined;

    const targetCorreo = selectedUser ? selectedUser.correo : manualCorreo.trim().toLowerCase();
    const trimmedTitle = title.trim();

    if (!selectedUser && !targetCorreo) {
      setSubmitError("Selecciona un asesor o ingresa su correo corporativo.");
      return;
    }

    if (!trimmedTitle) {
      setSubmitError("Ingresa el título de la evaluación.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auth_user_id: selectedUser?.auth_user_id ?? undefined,
          correo: targetCorreo,
          academy,
          title: trimmedTitle,
          scenario_id: academy === "atc" && scenarioId ? scenarioId : null,
          persona_id: academy === "comercial" && personaId ? personaId : null,
          scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          due_at: dueAt ? new Date(dueAt).toISOString() : null,
          hostility_level: hostilityLevel,
          notes: notes.trim() || null,
        }),
      });

      const data = (await res.json()) as { exam?: ExamAssignmentItem; error?: string };
      if (!res.ok) {
        setSubmitError(data.error ?? "No se pudo asignar la evaluación.");
        return;
      }

      setTitle("");
      setScenarioId("");
      setPersonaId("");
      setScheduledAt("");
      setDueAt("");
      setHostilityLevel(3);
      setNotes("");
      if (!selectedUser) setManualCorreo("");
      setSubmitSuccess(`Evaluación asignada correctamente a ${data.exam?.correo ?? targetCorreo}.`);
      await loadExams();
    } catch {
      setSubmitError("Error de conexión al asignar la evaluación.");
    } finally {
      setSubmitting(false);
    }
  }

  function resolveTargetLabel(exam: ExamAssignmentItem): string {
    if (exam.scenario_id) {
      return scenarioTitleById.get(exam.scenario_id) ?? exam.scenario_id;
    }
    if (exam.persona_id) {
      return personaNameById.get(exam.persona_id) ?? exam.persona_id;
    }
    return "Libre según academia";
  }

  function resolveAdvisorDisplay(exam: ExamAssignmentItem): { primary: string; secondary: string | null } {
    const matched =
      userByAuthId.get(exam.auth_user_id) ?? userByCorreo.get(exam.correo.toLowerCase());
    if (!matched) {
      return { primary: exam.correo, secondary: null };
    }
    const fullName = [matched.nombres, matched.apellidos].filter(Boolean).join(" ").trim();
    return fullName
      ? { primary: fullName, secondary: exam.correo }
      : { primary: exam.correo, secondary: null };
  }

  return (
    <div className={cn("flex flex-col gap-xl", className)}>
      <Card
        eyebrow="Modo Examen · Asignación oficial"
        title="Asignar nueva evaluación"
        description="Asigna evaluaciones formales por asesor y academia para que aparezcan en su panel de Modo Examen."
        action={<ClipboardPlus aria-hidden="true" className="size-5 text-win-orange" />}
      >
        <form onSubmit={handleSubmit} className="grid gap-lg md:grid-cols-2">
          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-advisor-select" className="text-meta font-medium text-ink">
              Asesor
            </label>
            {users.length > 0 ? (
              <select
                id="exam-advisor-select"
                value={selectedAdvisorKey}
                onChange={(e) => handleAdvisorChange(e.target.value)}
                className={INPUT_CLASS}
              >
                {users.map((u) => {
                  const key = u.auth_user_id || u.correo;
                  return (
                    <option key={key} value={key}>
                      {formatAdvisorName(u)}
                    </option>
                  );
                })}
                <option value={MANUAL_ADVISOR_VALUE}>Ingresar correo manualmente…</option>
              </select>
            ) : (
              <input
                id="exam-advisor-select"
                type="email"
                value={manualCorreo}
                onChange={(e) => setManualCorreo(e.target.value)}
                placeholder="asesor@win.pe"
                className={INPUT_CLASS}
              />
            )}
          </div>

          {users.length > 0 && selectedAdvisorKey === MANUAL_ADVISOR_VALUE ? (
            <div className="flex flex-col gap-2xs">
              <label htmlFor="exam-manual-correo" className="text-meta font-medium text-ink">
                Correo corporativo del asesor
              </label>
              <input
                id="exam-manual-correo"
                type="email"
                value={manualCorreo}
                onChange={(e) => setManualCorreo(e.target.value)}
                placeholder="asesor@win.pe"
                className={INPUT_CLASS}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-2xs">
              <label htmlFor="exam-academy-select" className="text-meta font-medium text-ink">
                Academia
              </label>
              <select
                id="exam-academy-select"
                value={academy}
                onChange={(e) => handleAcademyChange(e.target.value as ExamAcademyOption)}
                className={INPUT_CLASS}
              >
                {EXAM_ACADEMIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {users.length > 0 && selectedAdvisorKey === MANUAL_ADVISOR_VALUE ? (
            <div className="flex flex-col gap-2xs">
              <label htmlFor="exam-academy-select-manual" className="text-meta font-medium text-ink">
                Academia
              </label>
              <select
                id="exam-academy-select-manual"
                value={academy}
                onChange={(e) => handleAcademyChange(e.target.value as ExamAcademyOption)}
                className={INPUT_CLASS}
              >
                {EXAM_ACADEMIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-title-input" className="text-meta font-medium text-ink">
              Título de la evaluación
            </label>
            <input
              id="exam-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Certificación Q2 · Manejo de objeciones"
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-target-select" className="text-meta font-medium text-ink">
              {academy === "atc" ? "Escenario ATC (opcional)" : "Persona Comercial (opcional)"}
            </label>
            {academy === "atc" ? (
              <select
                id="exam-target-select"
                value={scenarioId}
                onChange={(e) => setScenarioId(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Sin escenario específico</option>
                {ATC_SCENARIOS.map((scenario) => (
                  <option key={scenario.id} value={scenario.id}>
                    {scenario.title}
                  </option>
                ))}
              </select>
            ) : (
              <select
                id="exam-target-select"
                value={personaId}
                onChange={(e) => setPersonaId(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Sin persona específica</option>
                {PERSONAS.map((persona) => (
                  <option key={persona.id} value={persona.id}>
                    {persona.name} · {persona.archetype}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-hostility-select" className="text-meta font-medium text-ink">
              Nivel de hostilidad de la llamada (1–7)
            </label>
            <select
              id="exam-hostility-select"
              value={hostilityLevel}
              onChange={(e) => setHostilityLevel(Number(e.target.value))}
              className={INPUT_CLASS}
            >
              {HOSTILITY_LEVELS.map((h) => (
                <option key={h.level} value={h.level}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-scheduled-at" className="text-meta font-medium text-ink">
              Fecha y hora programada
            </label>
            <input
              id="exam-scheduled-at"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-due-at" className="text-meta font-medium text-ink">
              Fecha límite (opcional)
            </label>
            <input
              id="exam-due-at"
              type="datetime-local"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="exam-notes" className="text-meta font-medium text-ink">
              Instrucciones (opcional)
            </label>
            <input
              id="exam-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Evaluar manejo de objeciones en Modo Examen"
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-md md:col-span-2">
            <p className="text-meta text-ink-muted">
              La evaluación se creará en estado <strong>Pendiente</strong> y será visible para el asesor.
            </p>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Asignando…" : "Asignar evaluación"}
            </Button>
          </div>
        </form>

        {submitError ? (
          <Notice tone="note" title="No se pudo asignar la evaluación" className="mt-lg">
            {submitError}
          </Notice>
        ) : null}

        {submitSuccess ? (
          <Notice tone="info" title="Evaluación registrada" className="mt-lg">
            {submitSuccess}
          </Notice>
        ) : null}
      </Card>

      <Card
        eyebrow="Seguimiento de evaluaciones"
        title="Evaluaciones asignadas"
        description="Listado en tiempo real de exámenes asignados desde Supabase."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadExams()}
            disabled={refreshing || loading}
            icon={<RefreshCw aria-hidden="true" className={cn("size-3.5", refreshing && "animate-spin")} />}
          >
            Actualizar
          </Button>
        }
        flush
      >
        {loadError ? (
          <div className="px-2xl py-lg">
            <Notice tone="note" title="Error al cargar evaluaciones">
              {loadError}
            </Notice>
          </div>
        ) : null}

        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[680px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Asesor</th>
                <th className={TABLE.th}>Evaluación</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Escenario / Persona</th>
                <th className={TABLE.th}>Hostilidad</th>
                <th className={TABLE.th}>Programación</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className={TABLE.row}>
                  <td colSpan={7} className={cn(TABLE.td, "text-ink-muted")}>
                    Cargando evaluaciones asignadas…
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr className={TABLE.row}>
                  <td colSpan={7} className={cn(TABLE.td, "text-ink-muted")}>
                    No hay evaluaciones asignadas todavía.
                  </td>
                </tr>
              ) : (
                exams.map((exam) => {
                  const advisor = resolveAdvisorDisplay(exam);
                  const statusMeta = STATUS_META[exam.status] ?? {
                    label: exam.status,
                    tone: "neutral" as BadgeTone,
                  };
                  const hostility = exam.hostility_level ?? 3;
                  return (
                    <tr key={exam.id} className={TABLE.row}>
                      <td className={TABLE.td}>
                        <div className="flex flex-col">
                          <span className="font-medium text-ink">{advisor.primary}</span>
                          {advisor.secondary ? (
                            <span className="text-micro text-ink-muted">{advisor.secondary}</span>
                          ) : null}
                        </div>
                      </td>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{exam.title}</td>
                      <td className={TABLE.td}>
                        <Badge tone="neutral">{ACADEMY_LABELS[exam.academy] ?? exam.academy}</Badge>
                      </td>
                      <td className={cn(TABLE.td, "text-ink-muted")}>{resolveTargetLabel(exam)}</td>
                      <td className={TABLE.td}>
                        <Badge tone={hostility >= 5 ? "failed" : hostility >= 4 ? "note" : "info"}>
                          Nivel {hostility}/7
                        </Badge>
                      </td>
                      <td className={cn(TABLE.td, "text-ink-muted")}>
                        {exam.scheduled_at
                          ? formatDate(exam.scheduled_at)
                          : exam.due_at
                            ? `Límite: ${formatDate(exam.due_at)}`
                            : formatDate(exam.created_at)}
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
