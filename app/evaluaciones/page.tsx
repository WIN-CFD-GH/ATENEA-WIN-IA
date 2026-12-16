"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import type { AcademySlug, AssignedExam } from "@/lib/domain/academies";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";

type ExamStatus = "pending" | "completed" | "cancelled";

type ExamAssignmentItem = AssignedExam & {
  status: ExamStatus;
  advisorName?: string;
  hostilityLevel?: number;
  scheduledAt?: string;
  notes?: string;
};

type ExamAssignmentRow = {
  id: string;
  academy: string | null;
  title: string | null;
  scenario_id: string | null;
  status: string | null;
  due_at: string | null;
  scheduled_at: string | null;
  hostility_level: number | null;
  notes: string | null;
  advisor_full_name_snapshot: string | null;
};

function normalizeAcademy(raw: unknown): AcademySlug {
  if (raw === "at" || raw === "atencion-tecnologica") return "atencion-tecnologica";
  if (
    raw === "comercial" ||
    raw === "atc" ||
    raw === "fidelizaciones" ||
    raw === "reclamos"
  ) {
    return raw;
  }
  return "comercial";
}

function normalizeStatus(raw: unknown): ExamStatus {
  if (raw === "completed" || raw === "cancelled") return raw;
  return "pending";
}

const STATUS_BADGE: Record<ExamStatus, { label: string; tone: "orange" | "ready" | "neutral" }> = {
  pending: { label: "Modo Examen", tone: "orange" },
  completed: { label: "Completada", tone: "ready" },
  cancelled: { label: "Cancelada", tone: "neutral" },
};

type LoadResult = {
  key: string;
  exams: ExamAssignmentItem[];
  error: string | null;
};

export default function EvaluacionesPage() {
  const { role, userId, authLoading, enabledAcademies } = useRole();
  const filter = useAcademyFilter();
  const isStaff = role === "supervisor" || role === "administrador";

  const canQuery = !authLoading && supabaseConfigured() && Boolean(userId);
  const queryKey = canQuery ? `${userId}:${role}:${enabledAcademies.join(",")}` : null;
  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    if (!queryKey || !userId) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();
    const currentKey = queryKey;

    async function loadAssignments() {
      let query = supabase
        .from("exam_assignments")
        .select(
          "id, academy, title, scenario_id, status, due_at, scheduled_at, hostility_level, notes, advisor_full_name_snapshot",
        )
        .order("created_at", { ascending: false });

      if (!isStaff) {
        query = query
          .or(`auth_user_id.eq.${userId},advisor_id.eq.${userId}`)
          .eq("status", "pending");
      } else if (role === "supervisor" && enabledAcademies.length > 0) {
        query = query.in("academy", [...enabledAcademies]);
      }

      const { data, error } = await query;
      if (!active) return;

      if (error) {
        setResult({
          key: currentKey,
          exams: [],
          error: "No se pudieron cargar las evaluaciones desde Supabase.",
        });
        return;
      }

      const rows = (data ?? []) as ExamAssignmentRow[];
      const mapped: ExamAssignmentItem[] = rows.map((row) => {
        const academy = normalizeAcademy(row.academy);
        const scenarioId = row.scenario_id?.trim() || "";
        const scenarioHref =
          academy === "atc"
            ? `/entrenador-atc/sesion/${scenarioId}?modo=examen`
            : `/entrenador/sesion/${scenarioId}?modo=examen`;

        return {
          id: String(row.id),
          title: row.title?.trim() || "Evaluación asignada",
          academy,
          scenarioHref,
          dueDate: typeof row.due_at === "string" ? row.due_at : undefined,
          status: normalizeStatus(row.status),
          advisorName:
            typeof row.advisor_full_name_snapshot === "string" &&
            row.advisor_full_name_snapshot.trim().length > 0
              ? row.advisor_full_name_snapshot.trim()
              : undefined,
          hostilityLevel:
            typeof row.hostility_level === "number" ? row.hostility_level : undefined,
          scheduledAt:
            typeof row.scheduled_at === "string" ? row.scheduled_at : undefined,
          notes:
            typeof row.notes === "string" && row.notes.trim().length > 0
              ? row.notes.trim()
              : undefined,
        };
      });

      setResult({ key: currentKey, exams: mapped, error: null });
    }

    void loadAssignments();

    return () => {
      active = false;
    };
  }, [enabledAcademies, isStaff, queryKey, role, userId]);

  const loading = authLoading || (queryKey !== null && result?.key !== queryKey);
  const exams = queryKey !== null && result?.key === queryKey ? result.exams : [];
  const loadError = queryKey !== null && result?.key === queryKey ? result.error : null;
  const visibleExams = exams.filter((exam) => filter.matchesAcademy(exam.academy));

  return (
    <>
      <PageHeader
        eyebrow="Control de Evaluaciones · RFC-0046"
        title="Evaluaciones"
        description={
          isStaff
            ? "Supervisa las evaluaciones oficiales en Modo Examen asignadas a los asesores de tu academia."
            : "Las evaluaciones oficiales solo aparecen cuando son activadas por tu supervisor o administrador."
        }
        meta={<Badge tone="orange">{role === "asesor" ? "Modo Asesor" : "Control de Supervisión"}</Badge>}
        actions={
          <AcademyFilterBar
            selected={filter.selected}
            onSelect={filter.setSelected}
            enabledAcademies={filter.enabledAcademies}
            showAllOption={role === "administrador" || filter.enabledAcademies.length > 1}
          />
        }
      />

      <div className="mt-xl">
        {loading ? (
          <Notice tone="note" title="Cargando evaluaciones">
            Consultando las evaluaciones asignadas en Supabase...
          </Notice>
        ) : loadError ? (
          <Notice tone="note" title="Error al cargar evaluaciones">
            {loadError}
          </Notice>
        ) : visibleExams.length === 0 ? (
          <Notice tone="note" title="Sin evaluaciones activadas">
            {isStaff
              ? "No hay evaluaciones registradas para los filtros seleccionados."
              : "No tienes evaluaciones activadas actualmente. Consulta con tu supervisor o administrador para recibir una evaluación."}
          </Notice>
        ) : (
          <div className="grid grid-cols-2 gap-md max-[900px]:grid-cols-1">
            {visibleExams.map((exam) => {
              const badge = STATUS_BADGE[exam.status];
              return (
                <Card
                  key={exam.id}
                  eyebrow={
                    exam.advisorName
                      ? `${ACADEMY_LABEL_BY_ID[exam.academy]} · ${exam.advisorName}`
                      : ACADEMY_LABEL_BY_ID[exam.academy]
                  }
                  title={
                    exam.status === "pending"
                      ? `Evaluación pendiente: ${exam.title}`
                      : exam.title
                  }
                  description={exam.notes}
                  action={<Badge tone={badge.tone}>{badge.label}</Badge>}
                >
                  {exam.status === "pending" ? (
                    <ButtonLink
                      href={exam.scenarioHref}
                      size="sm"
                      icon={<ArrowRight aria-hidden="true" className="size-4" />}
                    >
                      Iniciar evaluación
                    </ButtonLink>
                  ) : null}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
