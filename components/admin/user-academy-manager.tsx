"use client";

import {
  Activity,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  History,
  RefreshCw,
  Save,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABELS, type AcademyId, type ExamAssignmentItem } from "@/lib/auth/academies";
import { cn } from "@/lib/utils";

type CorporateUserItem = {
  id: string;
  auth_user_id: string;
  nombres: string;
  apellidos: string;
  tipo_documento: string;
  numero_documento_masked: string;
  correo: string;
  cargo: string;
  equipo: string;
  rol: "Administrador" | "Supervisor" | "Asesor";
  estado: "Activo" | "Inactivo" | "Pendiente";
  primer_ingreso_completado: boolean;
  academia_principal: AcademyId;
  academias_habilitadas: AcademyId[];
  supervisor_auth_user_id: string | null;
  supervisor_name: string | null;
  supervisor_correo: string | null;
  supervisor_cargo: string | null;
  supervisor_equipo: string | null;
};

type SupervisorOption = {
  auth_user_id: string;
  correo: string;
  nombre: string;
  rol: string;
  equipo: string;
};

type AcademyHistoryItem = {
  id: string;
  user_id: string;
  previous_academy: string | null;
  new_academy: string;
  changed_by_email: string | null;
  reason: string | null;
  created_at: string;
};

type PracticeSessionItem = {
  id: string;
  academy: string;
  mode: string;
  persona_id: string | null;
  scenario_id: string | null;
  date_label: string;
  duration_sec: number;
  outcome: string;
  overall_score: number | null;
  created_at: string;
};

const ALL_ACADEMIES: readonly AcademyId[] = [
  "comercial",
  "atc",
  "fidelizaciones",
  "reclamos",
  "atencion-tecnologica",
];

export function UserAcademyManager() {
  const [users, setUsers] = useState<CorporateUserItem[]>([]);
  const [supervisors, setSupervisors] = useState<SupervisorOption[]>([]);
  const [history, setHistory] = useState<AcademyHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"Todos" | "Asesor" | "Supervisor" | "Administrador">("Todos");

  const [editing, setEditing] = useState<CorporateUserItem | null>(null);
  const [nextAcademy, setNextAcademy] = useState<AcademyId>("comercial");
  const [nextEnabled, setNextEnabled] = useState<AcademyId[]>(["comercial"]);
  const [nextRol, setNextRol] = useState<"Administrador" | "Supervisor" | "Asesor">("Asesor");
  const [nextEstado, setNextEstado] = useState<"Activo" | "Inactivo" | "Pendiente">("Activo");
  const [nextSupervisorId, setNextSupervisorId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<CorporateUserItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSessions, setDetailSessions] = useState<PracticeSessionItem[]>([]);
  const [detailExams, setDetailExams] = useState<ExamAssignmentItem[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? "No se pudo cargar la gestión de usuarios.");
        return;
      }
      const data = (await res.json()) as {
        users?: CorporateUserItem[];
        supervisors?: SupervisorOption[];
        history?: AcademyHistoryItem[];
      };
      setUsers(data.users ?? []);
      setSupervisors(data.supervisors ?? []);
      setHistory(data.history ?? []);
    } catch {
      setError("Error de conexión al consultar usuarios en Supabase.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          setError(body.error ?? "No se pudo cargar la gestión de usuarios.");
          return;
        }
        const data = (await res.json()) as {
          users?: CorporateUserItem[];
          supervisors?: SupervisorOption[];
          history?: AcademyHistoryItem[];
        };
        if (!active) return;
        setUsers(data.users ?? []);
        setSupervisors(data.supervisors ?? []);
        setHistory(data.history ?? []);
      })
      .catch(() => {
        if (active) setError("Error de conexión al consultar usuarios en Supabase.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const userEmailById = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of users) map.set(u.id, u.correo);
    return map;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "Todos" && u.rol !== roleFilter) return false;
      if (!q) return true;
      return (
        u.correo.toLowerCase().includes(q) ||
        u.nombres.toLowerCase().includes(q) ||
        u.apellidos.toLowerCase().includes(q) ||
        u.equipo.toLowerCase().includes(q) ||
        u.rol.toLowerCase().includes(q) ||
        (u.supervisor_name ?? "").toLowerCase().includes(q)
      );
    });
  }, [roleFilter, search, users]);

  function startEdit(u: CorporateUserItem) {
    setEditing(u);
    setNextAcademy(u.academia_principal);
    setNextEnabled(u.academias_habilitadas);
    setNextRol(u.rol);
    setNextEstado(u.estado);
    setNextSupervisorId(u.supervisor_auth_user_id ?? "");
    setReason("");
    setFeedback(null);
  }

  async function openDetail(u: CorporateUserItem) {
    setSelectedUser(u);
    setDetailLoading(true);
    setDetailSessions([]);
    setDetailExams([]);
    try {
      const res = await fetch(
        `/api/admin/users?authUserId=${encodeURIComponent(u.auth_user_id)}`,
        { cache: "no-store" },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          sessions?: PracticeSessionItem[];
          exams?: ExamAssignmentItem[];
        };
        setDetailSessions(data.sessions ?? []);
        setDetailExams(data.exams ?? []);
      }
    } finally {
      setDetailLoading(false);
    }
  }

  function toggleEnabledAcademy(ac: AcademyId) {
    setNextEnabled((prev) => {
      if (prev.includes(ac)) {
        if (ac === nextAcademy) return prev;
        return prev.filter((item) => item !== ac);
      }
      return [...prev, ac];
    });
  }

  async function saveChanges() {
    if (!editing) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: editing.id,
          academia_principal: nextAcademy,
          academias_habilitadas: nextEnabled,
          rol: nextRol,
          estado: nextEstado,
          supervisor_auth_user_id: nextSupervisorId || null,
          reason: reason.trim() || "Corrección / asignación administrativa",
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? "No se pudo actualizar el usuario.");
        return;
      }
      setFeedback(`Usuario ${editing.correo} actualizado correctamente.`);
      setEditing(null);
      await loadData();
    } catch {
      setError("Error de red al guardar cambios.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-xl flex flex-col gap-xl">
      <Card
        eyebrow="Administración Corporativa · Supervisión Integral"
        title={`Usuarios, Supervisores y Academias (${filteredUsers.length})`}
        description="Consulta asesores y supervisores, inspecciona prácticas realizadas en ATENEA y gestiona academias asignadas."
        action={
          <Button type="button" variant="secondary" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw aria-hidden="true" className={cn("size-4", loading && "animate-spin")} />
            Actualizar
          </Button>
        }
        flush
      >
        <div className="flex flex-wrap items-center justify-between gap-md border-b border-line px-xl py-md">
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-faint"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por correo, nombre, equipo, supervisor o rol..."
              className="h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white pr-md pl-[38px] text-meta text-ink focus:border-win-orange focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2xs">
            {(["Todos", "Asesor", "Supervisor", "Administrador"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "cursor-pointer rounded-pill border px-md py-3xs text-meta font-medium transition-colors",
                  roleFilter === r
                    ? "border-win-orange bg-win-orange text-white"
                    : "border-line-strong bg-white text-ink-muted hover:text-ink",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {(error || feedback) ? (
          <div className="border-b border-line px-xl py-sm">
            {error ? <p className="text-meta text-tint-failed-ink">{error}</p> : null}
            {feedback ? (
              <p className="inline-flex items-center gap-2xs text-meta text-tint-ready-ink">
                <CheckCircle2 aria-hidden="true" className="size-4" />
                {feedback}
              </p>
            ) : null}
          </div>
        ) : null}

        {editing ? (
          <div className="border-b border-line bg-surface-muted p-xl">
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <div>
                <p className="text-micro uppercase text-win-orange-deep">Editando cuenta corporativa</p>
                <h3 className="font-display text-h3 text-ink">{editing.correo}</h3>
              </div>
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
            </div>

            <div className="mt-md grid grid-cols-4 gap-md max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1">
              <div>
                <label className="text-label font-medium text-ink">Academia principal</label>
                <select
                  value={nextAcademy}
                  onChange={(e) => {
                    const val = e.target.value as AcademyId;
                    setNextAcademy(val);
                    setNextEnabled((prev) => (prev.includes(val) ? prev : [val, ...prev]));
                  }}
                  className="mt-2xs h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta text-ink"
                >
                  {ALL_ACADEMIES.map((ac) => (
                    <option key={ac} value={ac}>
                      {ACADEMY_LABELS[ac]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-label font-medium text-ink">Rol</label>
                <select
                  value={nextRol}
                  onChange={(e) =>
                    setNextRol(e.target.value as "Administrador" | "Supervisor" | "Asesor")
                  }
                  className="mt-2xs h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta text-ink"
                >
                  <option value="Asesor">Asesor</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>

              <div>
                <label className="text-label font-medium text-ink">Estado</label>
                <select
                  value={nextEstado}
                  onChange={(e) =>
                    setNextEstado(e.target.value as "Activo" | "Inactivo" | "Pendiente")
                  }
                  className="mt-2xs h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta text-ink"
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                  <option value="Pendiente">Pendiente</option>
                </select>
              </div>

              <div>
                <label className="text-label font-medium text-ink">Supervisor asignado</label>
                <select
                  value={nextSupervisorId}
                  onChange={(e) => setNextSupervisorId(e.target.value)}
                  className="mt-2xs h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta text-ink"
                >
                  <option value="">Según equipo / Sin asignar</option>
                  {supervisors.map((sup) => (
                    <option key={sup.auth_user_id} value={sup.auth_user_id}>
                      {sup.nombre} ({sup.rol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-md">
              <p className="text-label font-medium text-ink">Academias habilitadas</p>
              <div className="mt-2xs flex flex-wrap gap-xs">
                {ALL_ACADEMIES.map((ac) => {
                  const selected = nextEnabled.includes(ac);
                  return (
                    <button
                      key={ac}
                      type="button"
                      onClick={() => toggleEnabledAcademy(ac)}
                      className={cn(
                        "cursor-pointer rounded-pill border px-md py-3xs text-meta font-medium transition-colors",
                        selected
                          ? "border-win-orange bg-win-orange text-white"
                          : "border-line-strong bg-white text-ink-muted hover:text-ink",
                      )}
                    >
                      {ACADEMY_LABELS[ac]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-md flex flex-wrap items-end gap-md">
              <div className="min-w-[260px] flex-1">
                <label className="text-label font-medium text-ink">Motivo del cambio</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ej. Corrección de campaña o reasignación de supervisor"
                  className="mt-2xs h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta text-ink"
                />
              </div>
              <Button type="button" variant="primary" onClick={() => void saveChanges()} disabled={saving}>
                <Save aria-hidden="true" className="size-4" />
                {saving ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </div>
        ) : null}

        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[980px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Correo corporativo</th>
                <th className={TABLE.th}>Nombre y Cargo</th>
                <th className={TABLE.th}>Equipo / Supervisor</th>
                <th className={TABLE.th}>Rol</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Primer ingreso</th>
                <th className={TABLE.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{u.correo}</td>
                  <td className={TABLE.td}>
                    <div className="flex flex-col">
                      <span className="font-medium text-ink">
                        {u.nombres} {u.apellidos}
                      </span>
                      <span className="text-micro text-ink-muted">{u.cargo}</span>
                    </div>
                  </td>
                  <td className={TABLE.td}>
                    <div className="flex flex-col">
                      <span className="text-meta text-ink">{u.equipo}</span>
                      <span className="text-micro text-ink-muted">
                        Sup: {u.supervisor_name ?? "Sin supervisor asignado"}
                      </span>
                    </div>
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone={u.rol === "Administrador" ? "orange" : u.rol === "Supervisor" ? "note" : "ready"}>
                      {u.rol}
                    </Badge>
                  </td>
                  <td className={TABLE.td}>
                    <span className="inline-flex items-center gap-3xs font-medium text-ink">
                      <Building2 aria-hidden="true" className="size-3.5 text-win-orange" />
                      {ACADEMY_LABELS[u.academia_principal]}
                    </span>
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone={u.primer_ingreso_completado ? "ready" : "note"}>
                      {u.primer_ingreso_completado ? "Completado" : "Pendiente"}
                    </Badge>
                  </td>
                  <td className={TABLE.td}>
                    <div className="flex flex-wrap gap-2xs">
                      <Button type="button" variant="secondary" size="sm" onClick={() => void openDetail(u)}>
                        <Eye aria-hidden="true" className="size-3.5" />
                        Ver prácticas
                      </Button>
                      <Button type="button" variant="secondary" size="sm" onClick={() => startEdit(u)}>
                        Gestionar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedUser ? (
        <Card
          eyebrow="Ficha Integral · Asesor, Supervisor y Prácticas"
          title={`${selectedUser.nombres} ${selectedUser.apellidos} (${selectedUser.correo})`}
          description={`Rol: ${selectedUser.rol} · Academia principal: ${ACADEMY_LABELS[selectedUser.academia_principal]}`}
          action={
            <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedUser(null)}>
              <X aria-hidden="true" className="size-4" />
              Cerrar ficha
            </Button>
          }
        >
          <div className="grid grid-cols-2 gap-lg max-[900px]:grid-cols-1">
            <div className="rounded-card border border-line bg-surface-muted p-lg">
              <p className="flex items-center gap-2xs text-micro font-semibold uppercase text-win-orange-deep">
                <UserCheck aria-hidden="true" className="size-4" /> Datos del Asesor / Usuario
              </p>
              <dl className="mt-sm grid grid-cols-2 gap-sm text-meta">
                <div>
                  <dt className="text-micro text-ink-muted">Documento ({selectedUser.tipo_documento})</dt>
                  <dd className="font-medium text-ink">{selectedUser.numero_documento_masked}</dd>
                </div>
                <div>
                  <dt className="text-micro text-ink-muted">Cargo</dt>
                  <dd className="font-medium text-ink">{selectedUser.cargo}</dd>
                </div>
                <div>
                  <dt className="text-micro text-ink-muted">Equipo / Área</dt>
                  <dd className="font-medium text-ink">{selectedUser.equipo}</dd>
                </div>
                <div>
                  <dt className="text-micro text-ink-muted">Estado</dt>
                  <dd className="font-medium text-ink">{selectedUser.estado}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-card border border-line bg-surface-muted p-lg">
              <p className="flex items-center gap-2xs text-micro font-semibold uppercase text-win-orange-deep">
                <UserCheck aria-hidden="true" className="size-4" /> Supervisor Responsable
              </p>
              {selectedUser.supervisor_name ? (
                <dl className="mt-sm grid grid-cols-2 gap-sm text-meta">
                  <div>
                    <dt className="text-micro text-ink-muted">Nombre</dt>
                    <dd className="font-medium text-ink">{selectedUser.supervisor_name}</dd>
                  </div>
                  <div>
                    <dt className="text-micro text-ink-muted">Correo</dt>
                    <dd className="font-medium text-ink">{selectedUser.supervisor_correo}</dd>
                  </div>
                  <div>
                    <dt className="text-micro text-ink-muted">Cargo</dt>
                    <dd className="font-medium text-ink">{selectedUser.supervisor_cargo ?? "Supervisor"}</dd>
                  </div>
                  <div>
                    <dt className="text-micro text-ink-muted">Equipo</dt>
                    <dd className="font-medium text-ink">{selectedUser.supervisor_equipo ?? selectedUser.equipo}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-sm text-meta text-ink-muted">
                  Sin supervisor asignado actualmente. Puedes asignarlo desde el botón <strong>Gestionar</strong>.
                </p>
              )}
            </div>
          </div>

          <div className="mt-xl">
            <h4 className="flex items-center gap-2xs font-display text-h3 text-ink">
              <Activity aria-hidden="true" className="size-4 text-win-orange" />
              Prácticas realizadas en ATENEA ({detailSessions.length})
            </h4>
            <div className={cn(TABLE.wrap, "mt-sm")}>
              <table className={cn(TABLE.table, "min-w-[680px]")}>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th className={TABLE.th}>Fecha</th>
                    <th className={TABLE.th}>Academia</th>
                    <th className={TABLE.th}>Modalidad</th>
                    <th className={TABLE.th}>Escenario / Persona</th>
                    <th className={TABLE.th}>Duración</th>
                    <th className={TABLE.th}>Puntuación</th>
                    <th className={TABLE.th}>Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {detailLoading ? (
                    <tr className={TABLE.row}>
                      <td colSpan={7} className={cn(TABLE.td, "text-ink-muted")}>
                        Cargando prácticas desde Supabase…
                      </td>
                    </tr>
                  ) : detailSessions.length === 0 ? (
                    <tr className={TABLE.row}>
                      <td colSpan={7} className={cn(TABLE.td, "text-ink-muted")}>
                        Este usuario aún no registra prácticas en ATENEA.
                      </td>
                    </tr>
                  ) : (
                    detailSessions.map((s) => (
                      <tr key={s.id} className={TABLE.row}>
                        <td className={TABLE.td}>{new Date(s.created_at).toLocaleString("es-PE")}</td>
                        <td className={TABLE.td}>{s.academy}</td>
                        <td className={TABLE.td}>
                          <Badge tone={s.mode === "exam" ? "orange" : "info"}>
                            {s.mode === "exam" ? "Examen" : "Entrenamiento"}
                          </Badge>
                        </td>
                        <td className={TABLE.td}>{s.scenario_id ?? s.persona_id ?? "—"}</td>
                        <td className={TABLE.td}>{Math.round(s.duration_sec)}s</td>
                        <td className={cn(TABLE.td, "font-semibold text-ink")}>
                          {s.overall_score !== null ? `${s.overall_score}/100` : "—"}
                        </td>
                        <td className={TABLE.td}>{s.outcome}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-xl">
            <h4 className="flex items-center gap-2xs font-display text-h3 text-ink">
              <ClipboardCheck aria-hidden="true" className="size-4 text-win-orange" />
              Evaluaciones Modo Examen programadas ({detailExams.length})
            </h4>
            <div className={cn(TABLE.wrap, "mt-sm")}>
              <table className={cn(TABLE.table, "min-w-[640px]")}>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th className={TABLE.th}>Título</th>
                    <th className={TABLE.th}>Academia</th>
                    <th className={TABLE.th}>Hostilidad</th>
                    <th className={TABLE.th}>Programación</th>
                    <th className={TABLE.th}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {detailExams.length === 0 ? (
                    <tr className={TABLE.row}>
                      <td colSpan={5} className={cn(TABLE.td, "text-ink-muted")}>
                        Sin evaluaciones asignadas.
                      </td>
                    </tr>
                  ) : (
                    detailExams.map((ex) => (
                      <tr key={ex.id} className={TABLE.row}>
                        <td className={cn(TABLE.td, "font-medium text-ink")}>{ex.title}</td>
                        <td className={TABLE.td}>{ACADEMY_LABELS[ex.academy] ?? ex.academy}</td>
                        <td className={TABLE.td}>Nivel {ex.hostility_level ?? 3}/7</td>
                        <td className={TABLE.td}>
                          {ex.scheduled_at
                            ? new Date(ex.scheduled_at).toLocaleString("es-PE")
                            : ex.due_at
                              ? `Límite: ${new Date(ex.due_at).toLocaleDateString("es-PE")}`
                              : "Inmediato"}
                        </td>
                        <td className={TABLE.td}>{ex.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      ) : null}

      <Card
        eyebrow="Auditoría · Trazabilidad"
        title="Historial de Modificaciones de Academia"
        description="Registro automático de quién modificó cada academia y cuándo."
        action={<History aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[680px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Fecha</th>
                <th className={TABLE.th}>Usuario</th>
                <th className={TABLE.th}>Cambio de academia</th>
                <th className={TABLE.th}>Responsable</th>
                <th className={TABLE.th}>Motivo</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr className={TABLE.row}>
                  <td className={cn(TABLE.td, "text-ink-muted")} colSpan={5}>
                    Aún no hay modificaciones registradas.
                  </td>
                </tr>
              ) : (
                history.map((h) => (
                  <tr key={h.id} className={TABLE.row}>
                    <td className={TABLE.td}>
                      {new Date(h.created_at).toLocaleString("es-PE")}
                    </td>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>
                      {userEmailById.get(h.user_id) ?? h.user_id}
                    </td>
                    <td className={TABLE.td}>
                      {(h.previous_academy ?? "—")} → <strong>{h.new_academy}</strong>
                    </td>
                    <td className={TABLE.td}>{h.changed_by_email ?? "Sistema"}</td>
                    <td className={TABLE.td}>{h.reason ?? "—"}</td>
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
