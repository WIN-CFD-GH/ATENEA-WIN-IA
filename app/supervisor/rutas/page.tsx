import { Layers } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import {
  computeAssignmentProgress,
  parseLearningModules,
  resolveAssignmentAcademy,
  type LearningAssignmentStatus,
} from "@/lib/learning/paths-types";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { formatAdvisorShortName, loadSupervisorTeamData } from "@/lib/supervisor/team-data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Progreso de Rutas · Supervisor",
};

const STATUS_LABEL: Record<LearningAssignmentStatus, string> = {
  assigned: "Asignada",
  in_progress: "En curso",
  completed: "Completada",
  inactive: "Desactivada",
};

const STATUS_TONE: Record<LearningAssignmentStatus, BadgeTone> = {
  assigned: "neutral",
  in_progress: "progress",
  completed: "ready",
  inactive: "failed",
};

export default async function SupervisorRutasPage() {
  const teamData = await loadSupervisorTeamData();
  const advisorAuthIds = teamData.advisors
    .map((a) => a.authUserId)
    .filter((v): v is string => typeof v === "string" && v.length > 0);

  type TeamAssignmentItem = {
    id: string;
    advisorId: string;
    advisorName: string;
    academyLabel: string;
    pathTitle: string;
    completedCount: number;
    pendingCount: number;
    totalCount: number;
    progressPercent: number;
    status: LearningAssignmentStatus;
    pendingTitles: string[];
  };

  const rows: TeamAssignmentItem[] = [];

  if (supabaseConfigured() && advisorAuthIds.length > 0) {
    const server = await createSupabaseServerClient();
    const db = createSupabaseAdminClient() ?? server;

    const [pathsRes, assignmentsRes] = await Promise.all([
      db.from("learning_paths").select("id, academy, academy_label, title, modules"),
      db
        .from("learning_path_assignments")
        .select(
          "id, learning_path_id, auth_user_id, user_id, academy, module_statuses, status, completed_at",
        )
        .in("auth_user_id", advisorAuthIds)
        .neq("status", "inactive")
        .order("created_at", { ascending: false }),
    ]);

    const pathById = new Map(
      (pathsRes.data ?? []).map((p) => [
        String(p.id),
        {
          academy: normalizeAcademySlug(p.academy) ?? "atc",
          academyLabel: String(p.academy_label ?? ""),
          title: String(p.title ?? ""),
          modules: parseLearningModules(p.modules),
        },
      ]),
    );
    const advisorByAuth = new Map(
      teamData.advisors.map((a) => [a.authUserId, a]),
    );

    for (const item of assignmentsRes.data ?? []) {
      const ownerId =
        typeof item.auth_user_id === "string"
          ? item.auth_user_id
          : typeof item.user_id === "string"
            ? item.user_id
            : "";
      const advisor = advisorByAuth.get(ownerId);
      if (!advisor) continue;
      const path = pathById.get(String(item.learning_path_id));
      if (!path) continue;
      const academy = resolveAssignmentAcademy(item.academy, path.academy);
      if (
        teamData.role !== "administrador" &&
        !advisor.enabledAcademies.includes(academy)
      ) {
        continue;
      }

      const progress = computeAssignmentProgress(
        path.modules,
        item.module_statuses,
        typeof item.status === "string" ? item.status : null,
        typeof item.completed_at === "string" ? item.completed_at : null,
      );
      const pendingTitles = progress.resolvedModules
        .filter((m) => m.status !== "completed")
        .map((m) => m.title);

      rows.push({
        id: String(item.id),
        advisorId: advisor.id,
        advisorName: formatAdvisorShortName(advisor),
        academyLabel: path.academyLabel || ACADEMY_LABEL_BY_ID[academy],
        pathTitle: path.title,
        completedCount: progress.completedCount,
        pendingCount: Math.max(0, progress.totalCount - progress.completedCount),
        totalCount: progress.totalCount,
        progressPercent: progress.progressPercent,
        status: progress.derivedStatus,
        pendingTitles,
      });
    }
  }

  const totalCompleted = rows.reduce((sum, r) => sum + r.completedCount, 0);
  const totalPending = rows.reduce((sum, r) => sum + r.pendingCount, 0);
  const avgProgress =
    rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + r.progressPercent, 0) / rows.length)
      : 0;

  return (
    <RoleGuard permission="view:supervisor-rutas">
      <PageHeader
        eyebrow="Vista Supervisor · Prioridad 3"
        title="Progreso de Rutas del Equipo"
        description="Seguimiento real de rutas asignadas, actividades completadas y pendientes de tu equipo en Supabase."
        meta={<Badge tone="note">{rows.length} asignaciones activas</Badge>}
      />

      <section
        aria-label="Resumen de rutas del equipo"
        className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1"
      >
        <StatCard
          emphasis="hero"
          label="Avance promedio del equipo"
          value={`${avgProgress}%`}
          detail="Sobre rutas activas asignadas"
        />
        <StatCard
          label="Actividades completadas"
          value={`${totalCompleted}`}
          detail="Módulos finalizados"
        />
        <StatCard
          label="Actividades pendientes"
          value={`${totalPending}`}
          detail="Módulos por completar"
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Seguimiento por asesor y academia"
        title="Rutas asignadas al equipo"
        action={<Layers aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {rows.length === 0 ? (
          <div className="p-xl">
            <Notice tone="note" title="Sin rutas asignadas en el equipo">
              Ningún asesor de tu equipo autorizado tiene rutas de aprendizaje activas asignadas actualmente en Supabase.
            </Notice>
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[820px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Asesor</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Ruta</th>
                  <th className={TABLE.th}>Progreso real</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Completadas / Pend.</th>
                  <th className={TABLE.th}>Actividades pendientes</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>
                      <Link href={`/coaching/${row.advisorId}`} className="hover:text-win-orange">
                        {row.advisorName}
                      </Link>
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone="orange">{row.academyLabel}</Badge>
                    </td>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>{row.pathTitle}</td>
                    <td className={TABLE.td}>
                      <div className="flex min-w-[130px] items-center gap-sm">
                        <Meter value={row.progressPercent} color="var(--win-orange)" />
                        <span className="text-meta font-medium text-ink">{row.progressPercent}%</span>
                      </div>
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      {row.completedCount} / {row.pendingCount}
                    </td>
                    <td className={cn(TABLE.td, "text-micro text-ink-muted")}>
                      {row.pendingTitles.length > 0 ? row.pendingTitles.join(", ") : "Todas completadas"}
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </RoleGuard>
  );
}
