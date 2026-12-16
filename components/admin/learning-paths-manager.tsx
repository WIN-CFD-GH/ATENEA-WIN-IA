"use client";

import {
  CheckCircle2,
  Layers,
  Plus,
  Power,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { Notice } from "@/components/ui/notice";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import type {
  LearningAssignmentStatus,
  LearningPathAdvisorOption,
  LearningPathAssignmentView,
  LearningPathCatalogItem,
} from "@/lib/learning/paths-types";
import { cn } from "@/lib/utils";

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

function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function LearningPathsManager() {
  const [paths, setPaths] = useState<LearningPathCatalogItem[]>([]);
  const [assignments, setAssignments] = useState<LearningPathAssignmentView[]>([]);
  const [advisors, setAdvisors] = useState<LearningPathAdvisorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Assignment form state
  const [selectedPathId, setSelectedPathId] = useState("");
  const [assignByAcademy, setAssignByAcademy] = useState(false);
  const [selectedAdvisorAuthId, setSelectedAdvisorAuthId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filter state
  const [search, setSearch] = useState("");
  const [academyFilter, setAcademyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/rutas", { cache: "no-store" });
      const json = (await res.json()) as {
        paths?: LearningPathCatalogItem[];
        assignments?: LearningPathAssignmentView[];
        advisors?: LearningPathAdvisorOption[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "No se pudieron cargar las rutas de aprendizaje.");
        return;
      }
      const nextPaths = json.paths ?? [];
      setPaths(nextPaths);
      setAssignments(json.assignments ?? []);
      setAdvisors(json.advisors ?? []);
      setSelectedPathId((prev) => prev || nextPaths[0]?.id || "");
    } catch {
      setError("Error de red al consultar rutas en Supabase.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/rutas", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as {
          paths?: LearningPathCatalogItem[];
          assignments?: LearningPathAssignmentView[];
          advisors?: LearningPathAdvisorOption[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(json.error ?? "No se pudieron cargar las rutas de aprendizaje.");
          return;
        }
        const nextPaths = json.paths ?? [];
        setPaths(nextPaths);
        setAssignments(json.assignments ?? []);
        setAdvisors(json.advisors ?? []);
        setSelectedPathId((prev) => prev || nextPaths[0]?.id || "");
      })
      .catch(() => {
        if (active) setError("Error de red al consultar rutas en Supabase.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedPath = useMemo(
    () => paths.find((p) => p.id === selectedPathId) ?? null,
    [paths, selectedPathId],
  );

  // Only show advisors belonging to the selected path's academy (error prevention)
  const eligibleAdvisors = useMemo(() => {
    if (!selectedPath) return advisors;
    return advisors.filter(
      (a) =>
        a.academia_principal === selectedPath.academy ||
        a.academias_habilitadas.includes(selectedPath.academy),
    );
  }, [advisors, selectedPath]);

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (academyFilter !== "all" && a.academy !== academyFilter) return false;
      if (statusFilter === "active" && a.status === "inactive") return false;
      if (statusFilter !== "all" && statusFilter !== "active" && a.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = [a.advisor_name, a.advisor_email, a.path_title, a.team, a.academy_label]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assignments, academyFilter, statusFilter, search]);

  async function handleAssign(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    if (!selectedPathId) {
      setError("Selecciona una ruta de aprendizaje.");
      return;
    }
    if (!assignByAcademy && !selectedAdvisorAuthId) {
      setError("Selecciona un asesor habilitado en esta academia.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/rutas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learning_path_id: selectedPathId,
          assign_by_academy: assignByAcademy,
          auth_user_id: assignByAcademy ? undefined : selectedAdvisorAuthId,
          due_at: dueDate ? new Date(`${dueDate}T23:59:59`).toISOString() : null,
          notes: notes.trim() || null,
        }),
      });
      const json = (await res.json()) as {
        createdCount?: number;
        skippedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "No se pudo asignar la ruta.");
        return;
      }
      setNotes("");
      setDueDate("");
      setSelectedAdvisorAuthId("");
      setFeedback(
        `Ruta asignada correctamente (${json.createdCount ?? 1} nueva${(json.createdCount ?? 1) === 1 ? "" : "s"}${json.skippedCount ? `, ${json.skippedCount} ya existente(s)` : ""}).`,
      );
      await loadData();
    } catch {
      setError("Error de red al guardar la asignación.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(row: LearningPathAssignmentView) {
    const isInactive = row.status === "inactive";
    const actionLabel = isInactive ? "reactivar" : "desactivar";
    if (!window.confirm(`¿Deseas ${actionLabel} la ruta «${row.path_title}» para ${row.advisor_name}?`)) {
      return;
    }
    setUpdatingId(row.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/rutas/${row.id}`, {
        method: isInactive ? "PATCH" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: isInactive ? JSON.stringify({ status: "assigned" }) : undefined,
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo actualizar la asignación.");
        return;
      }
      setFeedback(isInactive ? "Asignación reactivada." : "Asignación desactivada.");
      await loadData();
    } catch {
      setError("Error de red al actualizar la asignación.");
    } finally {
      setUpdatingId(null);
    }
  }

  const activeCount = assignments.filter((a) => a.status !== "inactive").length;
  const completedCount = assignments.filter((a) => a.status === "completed").length;

  return (
    <div className="flex flex-col gap-xl">
      {error ? (
        <Notice tone="note" title="Atención">
          {error}
        </Notice>
      ) : null}
      {feedback ? (
        <div className="flex items-center gap-xs rounded-card border border-tint-ready-ink/30 bg-tint-ready-bg px-lg py-md text-meta text-tint-ready-ink">
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <section aria-label="Resumen de rutas" className="grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard emphasis="hero" label="Rutas en Supabase" value={`${paths.length}`} detail="Catálogo oficial" />
        <StatCard label="Asignaciones activas" value={`${activeCount}`} detail="En seguimiento" />
        <StatCard label="Rutas completadas" value={`${completedCount}`} detail="100% de módulos" />
        <StatCard label="Asesores asignables" value={`${advisors.length}`} detail="Cuentas activas" />
      </section>

      {/* Assign form */}
      <Card
        eyebrow="Asignación en Supabase"
        title="Asignar Ruta de Aprendizaje"
        description="Asigna rutas a un asesor específico o por academia completa, respetando la segregación por academia."
        action={<Plus aria-hidden="true" className="size-5 text-win-orange-deep" />}
      >
        <form onSubmit={handleAssign} className="flex flex-col gap-md">
          <div className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
            <div>
              <label htmlFor="assign-path" className="block text-meta font-semibold text-ink">
                Ruta de aprendizaje
              </label>
              <select
                id="assign-path"
                value={selectedPathId}
                onChange={(e) => {
                  setSelectedPathId(e.target.value);
                  setSelectedAdvisorAuthId("");
                }}
                className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
              >
                {paths.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.academy_label}] {p.title} ({p.modules.length} módulos)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assign-advisor" className="block text-meta font-semibold text-ink">
                Asesor ({eligibleAdvisors.length} elegibles en {selectedPath?.academy_label ?? "academia"})
              </label>
              <select
                id="assign-advisor"
                disabled={assignByAcademy}
                value={selectedAdvisorAuthId}
                onChange={(e) => setSelectedAdvisorAuthId(e.target.value)}
                className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange disabled:bg-surface-muted disabled:text-ink-muted"
              >
                <option value="">
                  {assignByAcademy ? "Todos los asesores de la academia" : "Selecciona un asesor..."}
                </option>
                {eligibleAdvisors.map((a) => (
                  <option key={a.auth_user_id} value={a.auth_user_id}>
                    {a.name} ({a.correo})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="assign-due" className="block text-meta font-semibold text-ink">
                Fecha límite (opcional)
              </label>
              <input
                id="assign-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-md">
            <label className="inline-flex cursor-pointer items-center gap-xs text-meta text-ink">
              <input
                type="checkbox"
                checked={assignByAcademy}
                onChange={(e) => setAssignByAcademy(e.target.checked)}
                className="size-4 accent-win-orange"
              />
              <Users aria-hidden="true" className="size-4 text-win-orange-deep" />
              <span>
                Asignar a toda la academia <strong>{selectedPath?.academy_label ?? ""}</strong> ({eligibleAdvisors.length} asesores)
              </span>
            </label>

            <div className="flex items-center gap-sm">
              <input
                type="text"
                placeholder="Nota u objetivo (opcional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-64 rounded-lg border border-line bg-white px-md py-xs text-meta text-ink outline-none focus:border-win-orange max-[600px]:w-full"
              />
              <Button type="submit" variant="primary" disabled={submitting || !selectedPathId}>
                {submitting ? "Asignando..." : "Asignar ruta"}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Catalog */}
      <Card
        eyebrow="Catálogo oficial (Supabase)"
        title="Rutas disponibles"
        action={<Layers aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[600px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Ruta / Nivel</th>
                <th className={TABLE.th}>Módulos incluidos</th>
                <th className={cn(TABLE.th, TABLE.num)}>Total</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {paths.map((path) => (
                <tr key={path.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{path.academy_label}</td>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{path.title}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>
                    {path.modules.map((m) => m.title).join(" → ")}
                  </td>
                  <td className={cn(TABLE.td, TABLE.num)}>{path.modules.length}</td>
                  <td className={TABLE.td}>
                    <Badge tone={path.is_active ? "ready" : "neutral"}>
                      {path.is_active ? "Activa" : "Inactiva"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Assignments table */}
      <Card
        eyebrow="Seguimiento y control"
        title={`Asignaciones registradas (${filteredAssignments.length})`}
        action={
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={<RefreshCw aria-hidden="true" className="size-3.5" />}
            onClick={() => void loadData()}
          >
            Actualizar
          </Button>
        }
        flush
      >
        <div className="flex flex-wrap items-center gap-sm border-b border-line px-lg py-md">
          <div className="relative min-w-[220px] flex-1">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-sm size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              placeholder="Buscar por asesor, ruta o equipo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-(--control-xs) w-full rounded-pill border border-line-strong bg-white pr-md pl-2xl text-meta text-ink outline-none focus:border-win-orange"
            />
          </div>
          <select
            aria-label="Filtrar por academia"
            value={academyFilter}
            onChange={(e) => setAcademyFilter(e.target.value)}
            className="h-(--control-xs) rounded-pill border border-line-strong bg-white px-md text-meta text-ink outline-none focus:border-win-orange"
          >
            <option value="all">Todas las academias</option>
            <option value="comercial">Comercial</option>
            <option value="atc">ATC</option>
          </select>
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-(--control-xs) rounded-pill border border-line-strong bg-white px-md text-meta text-ink outline-none focus:border-win-orange"
          >
            <option value="active">Activas</option>
            <option value="all">Todas (incl. desactivadas)</option>
            <option value="assigned">Asignadas</option>
            <option value="in_progress">En curso</option>
            <option value="completed">Completadas</option>
            <option value="inactive">Desactivadas</option>
          </select>
        </div>

        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[920px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Asesor</th>
                <th className={TABLE.th}>Equipo</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Ruta</th>
                <th className={TABLE.th}>Progreso real</th>
                <th className={TABLE.th}>Estado</th>
                <th className={TABLE.th}>Límite / Cierre</th>
                <th className={cn(TABLE.th, "text-right")}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-2xl py-2xl text-center text-meta text-ink-muted">
                    Cargando asignaciones desde Supabase...
                  </td>
                </tr>
              ) : filteredAssignments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-2xl py-2xl text-center text-meta text-ink-muted">
                    No hay asignaciones de rutas registradas para este filtro.
                  </td>
                </tr>
              ) : (
                filteredAssignments.map((row) => (
                  <tr key={row.id} className={TABLE.row}>
                    <td className={TABLE.td}>
                      <p className="font-medium text-ink">{row.advisor_name}</p>
                      <p className="text-micro text-ink-muted">{row.advisor_email}</p>
                    </td>
                    <td className={TABLE.td}>
                      <span className="text-meta text-ink">{row.team || "Sin equipo"}</span>
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone="orange">{row.academy_label}</Badge>
                    </td>
                    <td className={TABLE.td}>
                      <p className="font-medium text-ink">{row.path_title}</p>
                      <p className="text-micro text-ink-muted">
                        {row.completed_count}/{row.total_count} módulos
                      </p>
                    </td>
                    <td className={TABLE.td}>
                      <div className="flex min-w-[130px] items-center gap-xs">
                        <Meter value={row.progress_percent} color="var(--win-orange)" />
                        <span className="text-meta font-semibold text-ink">{row.progress_percent}%</span>
                      </div>
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge>
                    </td>
                    <td className={TABLE.td}>
                      <span className="text-micro text-ink-muted">
                        {row.completed_at
                          ? `Completada: ${formatShortDate(row.completed_at)}`
                          : row.due_at
                            ? `Límite: ${formatShortDate(row.due_at)}`
                            : "Sin fecha límite"}
                      </span>
                    </td>
                    <td className={cn(TABLE.td, "text-right")}>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={updatingId === row.id}
                        icon={<Power aria-hidden="true" className="size-3.5" />}
                        onClick={() => void handleToggleActive(row)}
                      >
                        {row.status === "inactive" ? "Reactivar" : "Desactivar"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
