"use client";

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { UserDetailDrawer, type DrawerTab } from "@/components/admin/user-detail-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import {
  getDisplayUserName,
  VALID_ACADEMY_SLUGS,
  type AdminSupervisorOption,
  type AdminTeamOption,
  type AdminUserRow,
  type AdminUsersSummary,
} from "@/lib/admin/users-types";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "assigned" | "available" | "active" | "inactive" | "with_sessions";

function formatLastAccess(iso: string | null): string {
  if (!iso) return "Sin acceso";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function UsersManager() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [summary, setSummary] = useState<AdminUsersSummary | null>(null);
  const [teams, setTeams] = useState<AdminTeamOption[]>([]);
  const [supervisors, setSupervisors] = useState<AdminSupervisorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [academyFilter, setAcademyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [drawerState, setDrawerState] = useState<{
    userId: string;
    tab: DrawerTab;
  } | null>(null);

  const [resetUser, setResetUser] = useState<AdminUserRow | null>(null);
  const [resetConfirmed, setResetConfirmed] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/usuarios", { cache: "no-store" });
      const json = (await res.json()) as {
        users?: AdminUserRow[];
        summary?: AdminUsersSummary;
        teams?: AdminTeamOption[];
        supervisors?: AdminSupervisorOption[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "No se pudo cargar la lista de usuarios.");
        return;
      }
      setUsers(json.users ?? []);
      setSummary(json.summary ?? null);
      setTeams(json.teams ?? []);
      setSupervisors(json.supervisors ?? []);
    } catch {
      setError("Error de red al consultar usuarios desde Supabase.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/usuarios", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as {
          users?: AdminUserRow[];
          summary?: AdminUsersSummary;
          teams?: AdminTeamOption[];
          supervisors?: AdminSupervisorOption[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(json.error ?? "No se pudo cargar la lista de usuarios.");
          return;
        }
        setUsers(json.users ?? []);
        setSummary(json.summary ?? null);
        setTeams(json.teams ?? []);
        setSupervisors(json.supervisors ?? []);
      })
      .catch(() => {
        if (active) setError("Error de red al consultar usuarios desde Supabase.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.rol.trim().toLowerCase() !== roleFilter) return false;
      if (academyFilter !== "all" && u.academia_principal !== academyFilter) return false;
      if (statusFilter === "assigned" && !u.primer_ingreso_completado) return false;
      if (statusFilter === "available" && u.primer_ingreso_completado) return false;
      if (statusFilter === "active" && u.estado.trim().toLowerCase() !== "activo") return false;
      if (statusFilter === "inactive" && u.estado.trim().toLowerCase() === "activo") return false;
      if (statusFilter === "with_sessions" && u.practiceStats.totalSessions === 0) return false;
      if (q) {
        const haystack = [
          u.correo,
          u.nombres,
          u.apellidos,
          u.numero_documento ?? "",
          u.cargo,
          u.equipo,
          u.supervisor_name ?? "",
          u.supervisor_email ?? "",
          u.rol,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [users, search, roleFilter, academyFilter, statusFilter]);

  const activeDrawerUser = useMemo(
    () => (drawerState ? (users.find((u) => u.id === drawerState.userId) ?? null) : null),
    [drawerState, users],
  );

  async function handleToggleStatus(user: AdminUserRow) {
    const isCurrentlyActive = user.estado.trim().toLowerCase() === "activo";
    const nextStatus = isCurrentlyActive ? "Inactivo" : "Activo";
    const verb = isCurrentlyActive ? "desactivar" : "activar";
    if (!window.confirm(`¿Deseas ${verb} la cuenta ${user.correo}?`)) return;

    setTogglingId(user.id);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/usuarios/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estado: nextStatus,
          reason: `${nextStatus} desde Gestión de Usuarios`,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? `No se pudo ${verb} el usuario.`);
        return;
      }
      setToast(`Cuenta ${user.correo} marcada como ${nextStatus}.`);
      await fetchUsers();
    } catch {
      setError(`Error de red al ${verb} la cuenta.`);
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmReset() {
    if (!resetUser || !resetConfirmed) return;
    setResetting(true);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/usuarios/${resetUser.id}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = (await res.json()) as {
        error?: string;
        previousAdvisor?: string;
        sessionsInvalidated?: boolean;
      };
      if (!res.ok) {
        setError(json.error ?? "No se pudo reiniciar el perfil del asesor.");
        return;
      }
      setToast(
        `Perfil ${resetUser.correo} reiniciado. Los datos históricos${json.previousAdvisor ? ` de ${json.previousAdvisor}` : ""} permanecen intactos.${json.sessionsInvalidated ? " Sesiones anteriores invalidadas." : ""}`,
      );
      setResetUser(null);
      setResetConfirmed(false);
      await fetchUsers();
    } catch {
      setError("Error de red al reiniciar el perfil.");
    } finally {
      setResetting(false);
    }
  }

  const advisorWithDataCount = users.filter(
    (u) => u.rol.trim().toLowerCase() === "asesor" && u.primer_ingreso_completado,
  ).length;
  const advisorAvailableCount = users.filter(
    (u) => u.rol.trim().toLowerCase() === "asesor" && !u.primer_ingreso_completado,
  ).length;

  return (
    <div className="flex flex-col gap-xl">
      {/* KPIs */}
      <section
        aria-label="Resumen de usuarios y prácticas"
        className="grid grid-cols-4 gap-md max-[1024px]:grid-cols-2 max-[560px]:grid-cols-1"
      >
        <StatCard
          label="Cuentas totales"
          value={summary ? String(summary.totalUsers) : "—"}
          detail={
            summary
              ? `${summary.advisorUsers} asesores · ${summary.adminUsers} admin`
              : "Cargando..."
          }
          icon={<Users aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label="Asesores registrados"
          value={loading ? "—" : String(advisorWithDataCount)}
          detail="Con perfil completado"
          icon={<UserCheck aria-hidden="true" className="size-4" />}
          emphasis={advisorWithDataCount > 0 ? "hero" : "default"}
        />
        <StatCard
          label="Pendientes de completar"
          value={loading ? "—" : String(advisorAvailableCount)}
          detail="Cuentas genéricas disponibles"
          icon={<RotateCcw aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label="Prácticas preservadas"
          value={summary ? String(summary.totalSessions) : "—"}
          detail={
            summary
              ? `${summary.totalArchivedIdentities} identidades archivadas`
              : "Cargando..."
          }
          icon={<BookOpen aria-hidden="true" className="size-4" />}
        />
      </section>

      {/* Alerts */}
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-sm rounded-card border border-tint-failed-ink/25 bg-tint-failed-bg px-md py-sm text-meta text-tint-failed-ink"
        >
          <AlertTriangle aria-hidden="true" className="mt-[2px] size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {toast ? (
        <div
          role="status"
          className="flex items-center justify-between gap-sm rounded-card border border-tint-ready-ink/25 bg-tint-ready-bg px-md py-sm text-meta text-tint-ready-ink"
        >
          <span className="flex items-center gap-sm">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer text-micro font-semibold underline"
          >
            Cerrar
          </button>
        </div>
      ) : null}

      {/* Main Card */}
      <Card
        eyebrow="RFC-0052 · Cuentas genéricas capa01–capa40"
        title="Gestión de Usuarios, Prácticas y Evaluaciones"
        description="Administra cada cuenta corporativa, revisa prácticas y evaluaciones individuales y reinicia perfiles de forma segura conservando siempre la trazabilidad histórica."
        action={
          <Button
            variant="secondary"
            size="sm"
            icon={
              <RefreshCw
                aria-hidden="true"
                className={cn("size-3.5", loading && "animate-spin")}
              />
            }
            onClick={() => void fetchUsers()}
          >
            Actualizar
          </Button>
        }
        flush
      >
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-sm border-b border-line px-2xl pb-md">
          <div className="relative min-w-[240px] flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por correo, nombre, documento o equipo..."
              className="h-(--control-xs) w-full rounded-pill border border-line-strong bg-white pr-md pl-2xl text-meta text-ink outline-none focus:border-win-orange"
            />
          </div>

          <select
            aria-label="Filtrar por rol"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-(--control-xs) rounded-pill border border-line-strong bg-white px-md text-meta text-ink outline-none focus:border-win-orange"
          >
            <option value="all">Todos los roles</option>
            <option value="asesor">Asesores</option>
            <option value="supervisor">Supervisores</option>
            <option value="administrador">Administradores</option>
          </select>

          <select
            aria-label="Filtrar por academia"
            value={academyFilter}
            onChange={(e) => setAcademyFilter(e.target.value)}
            className="h-(--control-xs) rounded-pill border border-line-strong bg-white px-md text-meta text-ink outline-none focus:border-win-orange"
          >
            <option value="all">Todas las academias</option>
            {VALID_ACADEMY_SLUGS.map((slug) => (
              <option key={slug} value={slug}>
                {ACADEMY_LABEL_BY_ID[slug]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-(--control-xs) rounded-pill border border-line-strong bg-white px-md text-meta text-ink outline-none focus:border-win-orange"
          >
            <option value="all">Todos los estados</option>
            <option value="assigned">Perfil completado</option>
            <option value="available">Pendiente de completar</option>
            <option value="active">Cuentas activas</option>
            <option value="inactive">Cuentas inactivas</option>
            <option value="with_sessions">Con prácticas</option>
          </select>
        </div>

        {/* Table */}
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[1200px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Correo corporativo</th>
                <th className={TABLE.th}>Nombre y documento</th>
                <th className={TABLE.th}>Equipo</th>
                <th className={TABLE.th}>Supervisor</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Estado</th>
                <th className={TABLE.th}>Último acceso</th>
                <th className={TABLE.th}>Prácticas / Prom.</th>
                <th className={cn(TABLE.th, "text-right")}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-2xl py-2xl text-center text-meta text-ink-muted">
                    Cargando usuarios, accesos y prácticas desde Supabase...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-2xl py-2xl text-center text-meta text-ink-muted">
                    No se encontraron usuarios con los filtros actuales.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isAdmin = user.rol.trim().toLowerCase() === "administrador";
                  const isActive = user.estado.trim().toLowerCase() === "activo";
                  const displayName = getDisplayUserName(user);
                  const hasAdvisorData =
                    user.primer_ingreso_completado || displayName !== "Sin registrar";
                  const sessions = user.practiceStats.totalSessions;
                  const avg = user.practiceStats.avgScore;

                  return (
                    <tr key={user.id} className={TABLE.row}>
                      <td className={TABLE.td}>
                        <p className="font-medium text-ink">{user.correo}</p>
                        <div className="mt-3xs flex flex-wrap items-center gap-3xs">
                          <Badge tone={isAdmin ? "dark" : "neutral"}>{user.rol}</Badge>
                          {user.archivedIdentitiesCount > 0 ? (
                            <Badge tone="info">
                              {user.archivedIdentitiesCount} hist.
                            </Badge>
                          ) : null}
                        </div>
                      </td>

                      <td className={TABLE.td}>
                        {hasAdvisorData ? (
                          <div>
                            <p className="font-medium text-ink">{displayName}</p>
                            <p className="text-micro text-ink-muted">
                              {user.tipo_documento}: {user.numero_documento ?? "—"}
                            </p>
                          </div>
                        ) : (
                          <Badge tone="info">Pendiente de completar</Badge>
                        )}
                      </td>

                      <td className={TABLE.td}>
                        {user.equipo ? (
                          <span className="font-medium text-ink">{user.equipo}</span>
                        ) : (
                          <span className="text-micro text-ink-muted">Sin equipo</span>
                        )}
                      </td>

                      <td className={TABLE.td}>
                        {user.supervisor_name ? (
                          <div>
                            <p className="font-medium text-ink">{user.supervisor_name}</p>
                            {user.supervisor_email ? (
                              <p className="text-micro text-ink-muted">
                                {user.supervisor_email}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-micro text-ink-muted">Sin supervisor</span>
                        )}
                      </td>

                      <td className={TABLE.td}>
                        <Badge tone="orange">
                          {ACADEMY_LABEL_BY_ID[user.academia_principal] ?? user.academia_principal}
                        </Badge>
                        {user.academias_habilitadas.length > 1 ? (
                          <p className="mt-3xs text-micro text-ink-muted">
                            +{user.academias_habilitadas.length - 1} habilitadas
                          </p>
                        ) : null}
                      </td>

                      <td className={TABLE.td}>
                        <Badge tone={isActive ? "ready" : "failed"}>{user.estado}</Badge>
                      </td>

                      <td className={TABLE.td}>
                        <span className="text-micro text-ink-muted">
                          {formatLastAccess(user.lastSignInAt)}
                        </span>
                      </td>

                      <td className={TABLE.td}>
                        <button
                          type="button"
                          onClick={() =>
                            setDrawerState({ userId: user.id, tab: "practicas" })
                          }
                          className="group inline-flex cursor-pointer flex-col items-start text-left"
                        >
                          <span className="inline-flex items-center gap-2xs font-semibold text-ink group-hover:text-win-orange-deep">
                            <span>{sessions}</span>
                            {avg !== null ? (
                              <Badge
                                tone={
                                  avg >= 85 ? "ready" : avg >= 65 ? "progress" : "failed"
                                }
                              >
                                {avg}%
                              </Badge>
                            ) : (
                              <span className="text-micro font-normal text-ink-muted">S/N</span>
                            )}
                          </span>
                        </button>
                      </td>

                      <td className={cn(TABLE.td, "text-right")}>
                        <div className="inline-flex flex-wrap items-center justify-end gap-3xs">
                          <Button
                            variant="secondary"
                            size="sm"
                            title="Ver perfil, editar datos y cambiar academia"
                            icon={<Settings2 aria-hidden="true" className="size-3.5" />}
                            onClick={() =>
                              setDrawerState({ userId: user.id, tab: "perfil" })
                            }
                          >
                            Perfil
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            title="Consultar historial de prácticas"
                            icon={<BookOpen aria-hidden="true" className="size-3.5" />}
                            onClick={() =>
                              setDrawerState({ userId: user.id, tab: "practicas" })
                            }
                          >
                            Prácticas
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            title="Consultar evaluaciones y certificaciones"
                            icon={<ClipboardCheck aria-hidden="true" className="size-3.5" />}
                            onClick={() =>
                              setDrawerState({ userId: user.id, tab: "evaluaciones" })
                            }
                          >
                            Evaluaciones
                          </Button>
                          {!isAdmin ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Reiniciar perfil del asesor"
                              icon={<RotateCcw aria-hidden="true" className="size-3.5" />}
                              onClick={() => {
                                setResetConfirmed(false);
                                setResetUser(user);
                              }}
                            >
                              Reiniciar
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={togglingId === user.id}
                            title={isActive ? "Desactivar usuario" : "Activar usuario"}
                            icon={<Power aria-hidden="true" className="size-3.5" />}
                            onClick={() => void handleToggleStatus(user)}
                          >
                            {isActive ? "Desactivar" : "Activar"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Drawer */}
      {activeDrawerUser && drawerState ? (
        <UserDetailDrawer
          key={`${activeDrawerUser.id}-${drawerState.tab}-${activeDrawerUser.fecha_actualizacion}`}
          user={activeDrawerUser}
          initialTab={drawerState.tab}
          teams={teams}
          supervisors={supervisors}
          onClose={() => setDrawerState(null)}
          onUserUpdated={fetchUsers}
          onRequestReset={(u) => {
            setResetConfirmed(false);
            setResetUser(u);
          }}
        />
      ) : null}

      {/* RFC-0052 Tarea 5: Explicit confirmation modal */}
      {resetUser ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-win-black/50 p-lg backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="¿Deseas reiniciar este usuario?"
          onClick={() => {
            if (!resetting) setResetUser(null);
          }}
        >
          <div
            className="w-full max-w-lg rounded-card border border-line bg-white p-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-md">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint-orange-bg text-win-orange-deep">
                <ShieldAlert aria-hidden="true" className="size-5" />
              </div>
              <div>
                <h3 className="text-h3 text-ink">¿Deseas reiniciar este usuario?</h3>
                <p className="mt-2xs text-meta text-ink-muted">
                  Cuenta afectada: <strong className="text-ink">{resetUser.correo}</strong>
                </p>
              </div>
            </div>

            <div className="mt-lg space-y-sm text-meta">
              <div className="rounded-card border border-line bg-surface-muted p-md">
                <p className="font-semibold text-ink">Datos que serán reiniciados:</p>
                <ul className="mt-2xs list-disc pl-lg text-micro text-ink-muted">
                  <li>Nombres, apellidos, tipo y número de documento</li>
                  <li>Cargo, equipo y asignación de academia activa</li>
                  <li>Estado marcado como pendiente de completar (Primer Ingreso)</li>
                  <li>Sesiones activas anteriores invalidadas en Supabase Auth</li>
                </ul>
              </div>

              <div className="rounded-card border border-tint-ready-ink/25 bg-tint-ready-bg/40 p-md">
                <p className="font-semibold text-tint-ready-ink">Historial que se conservará:</p>
                <ul className="mt-2xs list-disc pl-lg text-micro text-ink">
                  <li>Correo corporativo y rol <strong>Asesor</strong></li>
                  <li>
                    <strong>{resetUser.practiceStats.totalSessions} prácticas</strong> registradas
                  </li>
                  <li>
                    Evaluaciones, criterios, recomendaciones y{" "}
                    <strong>{resetUser.certificationsCount} certificaciones</strong> vinculadas a
                    la identidad histórica del asesor actual
                  </li>
                  <li>Registro de auditoría de esta operación</li>
                </ul>
              </div>
            </div>

            <label className="mt-md flex cursor-pointer items-start gap-xs text-meta text-ink">
              <input
                type="checkbox"
                checked={resetConfirmed}
                onChange={(e) => setResetConfirmed(e.target.checked)}
                className="mt-[3px] size-4 accent-win-orange"
              />
              <span>
                Confirmo que deseo reiniciar el perfil de <strong>{resetUser.correo}</strong> para
                que el siguiente asesor complete sus datos desde cero.
              </span>
            </label>

            <div className="mt-xl flex items-center justify-end gap-sm">
              <Button
                variant="secondary"
                disabled={resetting}
                onClick={() => setResetUser(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                disabled={!resetConfirmed || resetting}
                icon={<RotateCcw aria-hidden="true" className="size-4" />}
                onClick={() => void confirmReset()}
              >
                {resetting ? "Reiniciando..." : "Confirmar reinicio"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
