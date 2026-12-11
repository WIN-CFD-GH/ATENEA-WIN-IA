"use client";

import { Building2, CheckCircle2, History, RefreshCw, Save, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ACADEMY_LABELS, type AcademyId } from "@/lib/auth/academies";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TABLE } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type CorporateUserItem = {
  id: string;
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

const ALL_ACADEMIES: readonly AcademyId[] = [
  "comercial",
  "atc",
  "fidelizaciones",
  "reclamos",
  "at",
];

export function UserAcademyManager() {
  const [users, setUsers] = useState<CorporateUserItem[]>([]);
  const [history, setHistory] = useState<AcademyHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState<CorporateUserItem | null>(null);
  const [nextAcademy, setNextAcademy] = useState<AcademyId>("comercial");
  const [nextEnabled, setNextEnabled] = useState<AcademyId[]>(["comercial"]);
  const [nextRol, setNextRol] = useState<"Administrador" | "Supervisor" | "Asesor">("Asesor");
  const [nextEstado, setNextEstado] = useState<"Activo" | "Inactivo" | "Pendiente">("Activo");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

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
        history?: AcademyHistoryItem[];
      };
      setUsers(data.users ?? []);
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
          history?: AcademyHistoryItem[];
        };
        if (!active) return;
        setUsers(data.users ?? []);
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
    if (!q) return users;
    return users.filter(
      (u) =>
        u.correo.toLowerCase().includes(q) ||
        u.nombres.toLowerCase().includes(q) ||
        u.apellidos.toLowerCase().includes(q) ||
        u.equipo.toLowerCase().includes(q) ||
        u.rol.toLowerCase().includes(q),
    );
  }, [search, users]);

  function startEdit(u: CorporateUserItem) {
    setEditing(u);
    setNextAcademy(u.academia_principal);
    setNextEnabled(u.academias_habilitadas);
    setNextRol(u.rol);
    setNextEstado(u.estado);
    setReason("");
    setFeedback(null);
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
          reason: reason.trim() || "Corrección / asignación administrativa de academia",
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
        eyebrow="Administración Corporativa · RFC-0051"
        title={`Cuentas y Asignación de Academias (${users.length})`}
        description="Consulta usuarios registrados en Supabase, corrige academias asignadas y audita el historial de modificaciones."
        action={
          <Button type="button" variant="secondary" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw aria-hidden="true" className={cn("size-4", loading && "animate-spin")} />
            Actualizar
          </Button>
        }
        flush
      >
        <div className="border-b border-line px-xl py-md">
          <div className="relative max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-faint"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por correo, nombre, equipo o rol..."
              className="h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white pr-md pl-[38px] text-meta text-ink focus:border-win-orange focus:outline-none"
            />
          </div>
          {error ? <p className="mt-sm text-meta text-tint-failed-ink">{error}</p> : null}
          {feedback ? (
            <p className="mt-sm inline-flex items-center gap-2xs text-meta text-tint-ready-ink">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              {feedback}
            </p>
          ) : null}
        </div>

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

            <div className="mt-md grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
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
                  placeholder="Ej. Corrección de campaña asignada"
                  className="mt-2xs h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta text-ink"
                />
              </div>
              <Button type="button" variant="primary" onClick={() => void saveChanges()} disabled={saving}>
                <Save aria-hidden="true" className="size-4" />
                {saving ? "Guardando..." : "Guardar asignación"}
              </Button>
            </div>
          </div>
        ) : null}

        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[820px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Correo corporativo</th>
                <th className={TABLE.th}>Nombre completo</th>
                <th className={TABLE.th}>Rol</th>
                <th className={TABLE.th}>Academia principal</th>
                <th className={TABLE.th}>Primer ingreso</th>
                <th className={TABLE.th}>Estado</th>
                <th className={TABLE.th}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{u.correo}</td>
                  <td className={TABLE.td}>
                    {u.nombres} {u.apellidos}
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
                    <Badge tone={u.estado === "Activo" ? "ready" : "failed"}>{u.estado}</Badge>
                  </td>
                  <td className={TABLE.td}>
                    <Button type="button" variant="secondary" onClick={() => startEdit(u)}>
                      Gestionar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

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
