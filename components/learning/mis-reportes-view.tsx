"use client";

import { ArrowUpRight, FileBarChart2, History } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useRole } from "@/components/auth/role-context";
import {
  AcademyFilter,
  useAccessibleAcademies,
} from "@/components/shared/academy-filter";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import {
  ACADEMY_LABELS,
  normalizeAcademy,
  type AcademyId,
} from "@/lib/auth/academies";
import type { Advisor } from "@/lib/domain/advisors";
import {
  ATC_RUBRIC,
  atcWeightedScore,
  type AtcCriterionScore,
} from "@/lib/domain/atc-rubric";
import {
  RUBRIC,
  weightedScore,
  type CriterionScore,
} from "@/lib/domain/rubric";
import { formatClock } from "@/lib/format";
import { ADVISORS } from "@/lib/mock/advisors";
import { cn } from "@/lib/utils";

export type ReportSessionItem = {
  id: string;
  academy: AcademyId;
  advisorId: string;
  userId?: string | null;
  mode?: "training" | "exam";
  dateLabel: string;
  durationSec: number;
  outcome: string;
  overallScore: number;
  evaluation: { criterionId: string; score: number }[];
  reportHref?: string;
};

function normalizeEvaluation(raw: unknown): { criterionId: string; score: number }[] {
  if (!Array.isArray(raw)) return [];
  const items: { criterionId: string; score: number }[] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    if (typeof record.criterionId !== "string") continue;
    const score = typeof record.score === "number" && Number.isFinite(record.score)
      ? Math.round(record.score)
      : 0;
    items.push({ criterionId: record.criterionId, score });
  }
  return items;
}

function normalizeApiSession(raw: unknown): ReportSessionItem | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const row = raw as Record<string, unknown>;
  const id = typeof row.id === "string" ? row.id.trim() : "";
  if (!id) return null;

  const rawAcademy =
    typeof row.academy === "string"
      ? row.academy
      : typeof row.scenarioId === "string"
        ? "atc"
        : "comercial";
  const academy = normalizeAcademy(rawAcademy);

  const advisorId =
    typeof row.advisor_id === "string"
      ? row.advisor_id
      : typeof row.advisorId === "string"
        ? row.advisorId
        : "adv-01";

  const userId = typeof row.user_id === "string" ? row.user_id : null;
  const mode = row.mode === "exam" ? "exam" : "training";

  const dateLabel =
    typeof row.date_label === "string"
      ? row.date_label
      : typeof row.dateLabel === "string"
        ? row.dateLabel
        : "Reciente";

  const durationSec =
    typeof row.duration_sec === "number" && Number.isFinite(row.duration_sec)
      ? Math.max(0, Math.round(row.duration_sec))
      : typeof row.durationSec === "number" && Number.isFinite(row.durationSec)
        ? Math.max(0, Math.round(row.durationSec))
        : 0;

  const outcome = typeof row.outcome === "string" ? row.outcome : "completed";
  const evaluation = normalizeEvaluation(row.evaluation);

  let overallScore = 0;
  if (typeof row.overall_score === "number" && Number.isFinite(row.overall_score)) {
    overallScore = Math.round(row.overall_score);
  } else if (academy === "atc") {
    overallScore = atcWeightedScore(evaluation as AtcCriterionScore[]);
  } else {
    overallScore = weightedScore(evaluation as CriterionScore[]);
  }

  const reportHref =
    academy === "comercial"
      ? `/entrenador/reportes/${id}`
      : academy === "atc"
        ? `/entrenador-atc/reportes/${id}`
        : undefined;

  return {
    id,
    academy,
    advisorId,
    userId,
    mode,
    dateLabel,
    durationSec,
    outcome,
    overallScore,
    evaluation,
    reportHref,
  };
}

export function MisReportesView({
  initialSessions = [],
  fallbackAdvisor,
}: {
  initialSessions?: readonly ReportSessionItem[];
  fallbackAdvisor?: Advisor | null;
}) {
  const { fullName, isAuthenticated, advisorId, userId, canAccessAcademy } =
    useRole();
  const {
    accessibleAcademies,
    selectedAcademy,
    setSelectedAcademy,
    matchesAcademy,
  } = useAccessibleAcademies(["comercial", "atc"]);

  const [fetchedSessions, setFetchedSessions] = useState<ReportSessionItem[]>(
    [],
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const controller = new AbortController();

    async function loadSessions() {
      try {
        const res = await fetch("/api/sessions?limit=50", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = (await res.json()) as { sessions?: unknown[] };
        if (!active || !Array.isArray(json.sessions)) return;
        const normalized = json.sessions
          .map(normalizeApiSession)
          .filter((item): item is ReportSessionItem => item !== null);
        setFetchedSessions(normalized);
      } catch {
        // Keep initial sessions on network or abort errors.
      }
    }

    void loadSessions();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated]);

  const scopedSessions = useMemo(() => {
    const byId = new Map<string, ReportSessionItem>();
    for (const session of fetchedSessions) {
      byId.set(session.id, session);
    }
    for (const session of initialSessions) {
      if (!byId.has(session.id)) {
        byId.set(session.id, session);
      }
    }

    const accessible = Array.from(byId.values()).filter((session) =>
      canAccessAcademy(session.academy),
    );

    if (isAuthenticated && (advisorId || userId)) {
      const ownSessions = accessible.filter(
        (session) =>
          (userId && session.userId === userId) ||
          (advisorId && session.advisorId === advisorId),
      );
      if (ownSessions.length > 0) return ownSessions;
    }

    return accessible;
  }, [
    fetchedSessions,
    initialSessions,
    canAccessAcademy,
    isAuthenticated,
    advisorId,
    userId,
  ]);

  const visibleSessions = useMemo(
    () => scopedSessions.filter((session) => matchesAcademy(session.academy)),
    [scopedSessions, matchesAcademy],
  );

  const advisor = fallbackAdvisor ?? ADVISORS[0] ?? null;
  const displayName = fullName ?? advisor?.name ?? "Asesor";

  const practiceTotal = useMemo(() => {
    if (visibleSessions.length > 0) {
      const sum = visibleSessions.reduce((acc, s) => acc + s.overallScore, 0);
      return Math.round(sum / visibleSessions.length);
    }
    return advisor ? weightedScore(advisor.practiceScores) : 0;
  }, [visibleSessions, advisor]);

  const sessionsCount =
    visibleSessions.length > 0
      ? visibleSessions.length
      : (advisor?.practiceSessions ?? 0);

  const criterionRows = useMemo(() => {
    const useAtcRubric = selectedAcademy === "atc";
    const rubric = useAtcRubric ? ATC_RUBRIC : RUBRIC;
    const relevantSessions = visibleSessions.filter((session) =>
      useAtcRubric
        ? session.academy === "atc"
        : session.academy !== "atc",
    );

    return rubric.map((criterion) => {
      const scoresForCriterion = relevantSessions
        .map(
          (session) =>
            session.evaluation.find((e) => e.criterionId === criterion.id)
              ?.score,
        )
        .filter((s): s is number => typeof s === "number");

      let score = 0;
      if (scoresForCriterion.length > 0) {
        score = Math.round(
          scoresForCriterion.reduce((sum, s) => sum + s, 0) /
            scoresForCriterion.length,
        );
      } else if (!useAtcRubric && advisor) {
        score =
          advisor.practiceScores[
            criterion.id as keyof typeof advisor.practiceScores
          ] ?? 0;
      }

      return {
        id: criterion.id,
        label: criterion.label,
        score,
      };
    });
  }, [selectedAcademy, visibleSessions, advisor]);

  const academyDetail =
    selectedAcademy === "all"
      ? accessibleAcademies.map((a) => ACADEMY_LABELS[a]).join(" y ")
      : `Academia ${ACADEMY_LABELS[selectedAcademy]}`;

  return (
    <>
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Reportes"
        description="Resultados de tus prácticas recientes y desglose por criterio de desempeño."
        meta={<Badge tone="ready">{displayName}</Badge>}
        actions={
          <ButtonLink href="/mis-practicas" variant="secondary" size="sm">
            Nueva práctica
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
        aria-label="Resumen de reportes"
        className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1"
      >
        <StatCard
          emphasis="hero"
          label="Promedio en práctica"
          value={`${practiceTotal}/100`}
          detail="Últimas sesiones registradas"
        />
        <StatCard
          label="Sesiones completadas"
          value={`${sessionsCount}`}
          detail={academyDetail}
        />
        <StatCard
          label="Meta recomendada"
          value="85/100"
          detail="Para optar por certificación"
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow={`Desempeño individual · ${academyDetail}`}
        title="Resultado por criterio en práctica"
        action={
          <FileBarChart2
            aria-hidden="true"
            className="size-5 text-win-orange-deep"
          />
        }
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[480px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Criterio</th>
                <th className={cn(TABLE.th, TABLE.num)}>
                  Mi puntaje en práctica
                </th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {criterionRows.map((criterion) => (
                <tr key={criterion.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>
                    {criterion.label}
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>
                    <ScorePill score={criterion.score} />
                  </td>
                  <td className={TABLE.td}>
                    <Badge
                      tone={
                        criterion.score >= 80
                          ? "ready"
                          : criterion.score >= 65
                            ? "note"
                            : "orange"
                      }
                    >
                      {criterion.score >= 80
                        ? "Consolidado"
                        : criterion.score >= 65
                          ? "En progreso"
                          : "Reforzar"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        className="mt-xl"
        eyebrow={`Historial reciente · ${academyDetail}`}
        title="Sesiones de práctica registradas"
        action={
          <History aria-hidden="true" className="size-5 text-win-orange" />
        }
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[600px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Fecha</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Modo</th>
                <th className={cn(TABLE.th, TABLE.num)}>Duración</th>
                <th className={cn(TABLE.th, TABLE.num)}>Puntaje</th>
                <th className={TABLE.th}>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {visibleSessions.length === 0 ? (
                <tr className={TABLE.row}>
                  <td colSpan={6} className={cn(TABLE.td, "text-ink-muted")}>
                    Aún no hay sesiones registradas para esta academia.
                  </td>
                </tr>
              ) : (
                visibleSessions.map((session) => (
                  <tr key={session.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "text-ink-muted")}>
                      {session.dateLabel}
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone="neutral">
                        {ACADEMY_LABELS[session.academy]}
                      </Badge>
                    </td>
                    <td className={TABLE.td}>
                      <Badge
                        tone={session.mode === "exam" ? "orange" : "neutral"}
                      >
                        {session.mode === "exam" ? "Examen" : "Entrenamiento"}
                      </Badge>
                    </td>
                    <td className={cn(TABLE.td, TABLE.num, "text-ink-muted")}>
                      {formatClock(session.durationSec)}
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <ScorePill score={session.overallScore} />
                    </td>
                    <td className={TABLE.td}>
                      {session.reportHref ? (
                        <Link
                          href={session.reportHref}
                          className="inline-flex items-center gap-2xs text-meta font-medium text-win-orange-deep hover:underline"
                        >
                          Ver reporte
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        </Link>
                      ) : (
                        <span className="text-meta text-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
