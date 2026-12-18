"use client";

import { useEffect, useMemo, useState } from "react";
import { FileBarChart2 } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { ATC_RUBRIC } from "@/lib/domain/atc-rubric";
import { RUBRIC } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";

interface PracticeSessionRow {
  id: string;
  academy: string;
  mode: "training" | "exam";
  scenario_id: string | null;
  persona_id: string | null;
  date_label: string;
  duration_sec: number;
  outcome: string;
  overall_score: number | null;
  evaluation: { criterionId?: string; score?: number }[] | null;
  advisor_full_name_snapshot: string | null;
  created_at: string;
}

export default function MisReportesPage() {
  const { userEmail } = useRole();
  const filter = useAcademyFilter();
  const [sessions, setSessions] = useState<PracticeSessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/sessions?mine=true&limit=50", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          sessions?: PracticeSessionRow[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "No se pudieron cargar tus reportes.");
          return;
        }
        setSessions(data.sessions ?? []);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Error de conexión al consultar tus reportes.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleSessions = useMemo(
    () =>
      sessions.filter((s) => {
        const slug = normalizeAcademySlug(s.academy) ?? "comercial";
        return filter.matchesAcademy(slug);
      }),
    [filter, sessions],
  );

  const scoredSessions = useMemo(
    () => visibleSessions.filter((s) => s.overall_score !== null && Number.isFinite(Number(s.overall_score))),
    [visibleSessions],
  );

  const averageScore = useMemo(() => {
    if (scoredSessions.length === 0) return null;
    const sum = scoredSessions.reduce((acc, s) => acc + Number(s.overall_score ?? 0), 0);
    return Math.round(sum / scoredSessions.length);
  }, [scoredSessions]);

  const latestCommercial = useMemo(
    () => visibleSessions.find((s) => normalizeAcademySlug(s.academy) === "comercial") ?? null,
    [visibleSessions],
  );
  const latestAtc = useMemo(
    () => visibleSessions.find((s) => normalizeAcademySlug(s.academy) === "atc") ?? null,
    [visibleSessions],
  );

  const commercialScores = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of latestCommercial?.evaluation ?? []) {
      if (item.criterionId && typeof item.score === "number") {
        map.set(item.criterionId, item.score);
      }
    }
    return map;
  }, [latestCommercial]);

  const atcScores = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of latestAtc?.evaluation ?? []) {
      if (item.criterionId && typeof item.score === "number") {
        map.set(item.criterionId, item.score);
      }
    }
    return map;
  }, [latestAtc]);

  const showCommercial = filter.matchesAcademy("comercial") && latestCommercial !== null;
  const showAtc = filter.matchesAcademy("atc") && latestAtc !== null;
  const holderLabel =
    visibleSessions[0]?.advisor_full_name_snapshot ?? userEmail ?? "Asesor";

  return (
    <RoleGuard permission="view:mis-reportes">
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Reportes"
        description="Resultados reales de tus prácticas y evaluaciones recientes persistidas en Supabase según tu academia."
        meta={<Badge tone="ready">{holderLabel}</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
            <ButtonLink href="/mis-practicas" variant="secondary" size="sm">
              Nueva práctica
            </ButtonLink>
          </div>
        }
      />

      {error ? (
        <Card className="mb-lg border-semantic-danger/30 bg-semantic-danger-soft/40">
          <p className="text-sm font-medium text-semantic-danger">{error}</p>
        </Card>
      ) : null}

      <section aria-label="Resumen de reportes" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard
          emphasis="hero"
          label="Promedio en sesiones"
          value={averageScore !== null ? `${averageScore}/100` : "—"}
          detail={`Academia ${ACADEMY_LABEL_BY_ID[filter.primaryAcademy]}`}
        />
        <StatCard
          label="Sesiones registradas"
          value={`${visibleSessions.length}`}
          detail="Filtrado por academia"
        />
        <StatCard
          label="Evaluaciones Modo Examen"
          value={`${visibleSessions.filter((s) => s.mode === "exam").length}`}
          detail="Registros reales en Supabase"
        />
      </section>

      {loading ? (
        <Card className="mt-xl">
          <p className="text-sm text-ink-muted">Cargando reportes reales desde Supabase...</p>
        </Card>
      ) : visibleSessions.length === 0 ? (
        <Card className="mt-xl">
          <p className="text-sm font-semibold text-ink">Aún no tienes reportes de prácticas registradas.</p>
          <p className="mt-xs text-xs text-ink-muted">
            Completa una simulación en tu academia habilitada para visualizar tu desglose por criterio.
          </p>
        </Card>
      ) : null}

      {showCommercial ? (
        <Card
          className="mt-xl"
          eyebrow={`Academia Comercial · Última sesión (${latestCommercial.date_label})`}
          title="Resultado por criterio en práctica Comercial"
          action={<FileBarChart2 aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[480px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Criterio</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Mi puntaje</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {RUBRIC.map((criterion) => {
                  const score = commercialScores.get(criterion.id) ?? 0;
                  return (
                    <tr key={criterion.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{criterion.label}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <ScorePill score={score} />
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={score >= 80 ? "ready" : score >= 65 ? "note" : "orange"}>
                          {score >= 80 ? "Consolidado" : score >= 65 ? "En progreso" : "Reforzar"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {showAtc ? (
        <Card
          className="mt-xl"
          eyebrow={`Academia ATC · Última sesión (${latestAtc.date_label})`}
          title="Resultado por criterio en práctica ATC"
          action={<FileBarChart2 aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[480px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Criterio ATC</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Mi puntaje</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {ATC_RUBRIC.map((criterion) => {
                  const score = atcScores.get(criterion.id) ?? 0;
                  return (
                    <tr key={criterion.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{criterion.label}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <ScorePill score={score} />
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={score >= 80 ? "ready" : score >= 65 ? "note" : "orange"}>
                          {score >= 80 ? "Consolidado" : score >= 65 ? "En progreso" : "Reforzar"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      <Card
        className="mt-xl"
        eyebrow="Prioridad 8C · Retroalimentación Personalizada"
        title="Fortalezas, brechas recurrentes y próxima práctica"
        description="Consulta tu comparativa histórica, evidencia verificable de tus llamadas y el escenario recomendado para tu siguiente práctica."
      >
        <ButtonLink href="/mi-retroalimentacion" size="sm">
          Abrir Mi Retroalimentación
        </ButtonLink>
      </Card>
    </RoleGuard>
  );
}
