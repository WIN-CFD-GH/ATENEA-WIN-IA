"use client";

import {
  AlertTriangle,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  History,
  MessageSquareText,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AUDIT_ACTION_LABEL_MAP,
  CRITERION_LABEL_MAP,
  formatDurationSeconds,
  fromDbAcademySlug,
  getDisplayUserName,
  OUTCOME_LABEL_MAP,
  VALID_ACADEMY_SLUGS,
  type AdminPracticeSessionRow,
  type AdminSupervisorOption,
  type AdminTeamOption,
  type AdminUserDetailPayload,
  type AdminUserRow,
  type CorporateRoleLabel,
  type CorporateStatusLabel,
  type DocumentTypeLabel,
} from "@/lib/admin/users-types";
import type { AcademySlug } from "@/lib/domain/academies";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { cn } from "@/lib/utils";

export type DrawerTab = "perfil" | "practicas" | "evaluaciones" | "auditoria";

type UserDetailDrawerProps = {
  user: AdminUserRow;
  initialTab: DrawerTab;
  teams: AdminTeamOption[];
  supervisors: AdminSupervisorOption[];
  onClose: () => void;
  onUserUpdated: () => Promise<void>;
  onRequestReset: (user: AdminUserRow) => void;
};

function scoreBadgeTone(score: number | null): BadgeTone {
  if (score === null) return "neutral";
  if (score >= 85) return "ready";
  if (score >= 65) return "progress";
  return "failed";
}

function outcomeBadgeTone(outcome: string): BadgeTone {
  if (outcome === "resolved" || outcome === "closed") return "ready";
  if (outcome === "transferred" || outcome === "callback") return "progress";
  return "failed";
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function humanizeId(raw: string | null | undefined): string {
  if (!raw) return "Sin especificar";
  return raw.replace(/[-_]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export function UserDetailDrawer({
  user,
  initialTab,
  teams,
  supervisors,
  onClose,
  onUserUpdated,
  onRequestReset,
}: UserDetailDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>(initialTab);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<AdminUserDetailPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [academyFilter, setAcademyFilter] = useState<string>("all");
  const [identityFilter, setIdentityFilter] = useState<string>("all");

  // Edit form state
  const [nombres, setNombres] = useState(user.nombres);
  const [apellidos, setApellidos] = useState(user.apellidos);
  const [tipoDocumento, setTipoDocumento] = useState<DocumentTypeLabel>(
    user.tipo_documento === "CE" ? "CE" : user.tipo_documento === "PTP" ? "PTP" : "DNI",
  );
  const [numeroDocumento, setNumeroDocumento] = useState(user.numero_documento ?? "");
  const [cargo, setCargo] = useState(user.cargo);
  const [teamId, setTeamId] = useState(user.team_id ?? "");
  const [supervisorAuthUserId, setSupervisorAuthUserId] = useState(
    user.supervisor_auth_user_id ?? "",
  );
  const [rol, setRol] = useState<CorporateRoleLabel>(
    user.rol === "Administrador"
      ? "Administrador"
      : user.rol === "Supervisor"
        ? "Supervisor"
        : "Asesor",
  );
  const [estado, setEstado] = useState<CorporateStatusLabel>(
    user.estado.toLowerCase() === "inactivo" ? "Inactivo" : "Activo",
  );
  const [primerIngreso, setPrimerIngreso] = useState(user.primer_ingreso_completado);
  const [academiaPrincipal, setAcademiaPrincipal] = useState<AcademySlug>(user.academia_principal);
  const [academiasHabilitadas, setAcademiasHabilitadas] = useState<AcademySlug[]>(
    user.academias_habilitadas,
  );
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/usuarios/${user.id}/practicas`, {
        cache: "no-store",
      });
      const json = (await res.json()) as AdminUserDetailPayload & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "No se pudo cargar el detalle del usuario.");
        return;
      }
      setDetail(json);
      const firstSession = json.sessions[0];
      if (firstSession) {
        setExpandedSessionId((prev) => prev ?? firstSession.id);
      }
    } catch {
      setError("Error de red al cargar el detalle del usuario.");
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/usuarios/${user.id}/practicas`, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as AdminUserDetailPayload & { error?: string };
        if (!active) return;
        if (!res.ok) {
          setError(json.error ?? "No se pudo cargar el detalle del usuario.");
          return;
        }
        setDetail(json);
        const firstSession = json.sessions[0];
        if (firstSession) {
          setExpandedSessionId((prev) => prev ?? firstSession.id);
        }
      })
      .catch(() => {
        if (active) setError("Error de red al cargar el detalle del usuario.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function toggleEnabledAcademy(slug: AcademySlug) {
    setAcademiasHabilitadas((prev) => {
      if (prev.includes(slug)) {
        if (slug === academiaPrincipal) return prev;
        return prev.filter((item) => item !== slug);
      }
      return [...prev, slug];
    });
  }

  function handlePrimaryAcademyChange(next: AcademySlug) {
    setAcademiaPrincipal(next);
    setAcademiasHabilitadas((prev) => (prev.includes(next) ? prev : [...prev, next]));
  }

  async function handleSaveUser(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);

    try {
      const initialTeamId = user.team_id ?? "";
      const initialSupervisorId = user.supervisor_auth_user_id ?? "";
      const bodyPayload: Record<string, unknown> = {
        nombres,
        apellidos,
        tipo_documento: tipoDocumento,
        numero_documento: numeroDocumento.trim() || null,
        cargo,
        rol,
        estado,
        primer_ingreso_completado: primerIngreso,
        academia_principal: academiaPrincipal,
        academias_habilitadas: academiasHabilitadas,
        reason: reason.trim() || undefined,
      };
      // RFC-0054: Send team_id and supervisor_auth_user_id strictly independently
      if (teamId !== initialTeamId) {
        bodyPayload.team_id = teamId || null;
      }
      if (supervisorAuthUserId !== initialSupervisorId) {
        bodyPayload.supervisor_auth_user_id = supervisorAuthUserId || null;
      }

      const res = await fetch(`/api/admin/usuarios/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      const json = (await res.json()) as {
        error?: string;
        academyChanged?: boolean;
        teamChanged?: boolean;
        supervisorChanged?: boolean;
      };
      if (!res.ok) {
        setError(json.error ?? "No se pudieron guardar los cambios.");
        return;
      }
      setReason("");
      const changes: string[] = [];
      if (json.teamChanged) changes.push("equipo");
      if (json.supervisorChanged) changes.push("supervisor");
      if (json.academyChanged) changes.push("academia");
      setFeedback(
        changes.length > 0
          ? `Perfil actualizado (${changes.join(", ")}) y registrado en auditoría.`
          : "Perfil actualizado y registrado en auditoría.",
      );
      await onUserUpdated();
      await loadDetail();
    } catch {
      setError("Error de red al guardar los cambios del usuario.");
    } finally {
      setSaving(false);
    }
  }

  const allSessions = useMemo(() => detail?.sessions ?? [], [detail]);
  const advisorIdentities = useMemo(() => detail?.advisorIdentities ?? [], [detail]);
  const academyHistory = useMemo(() => detail?.academyHistory ?? [], [detail]);
  const auditLogs = useMemo(() => detail?.auditLogs ?? [], [detail]);
  const certifications = useMemo(() => detail?.certifications ?? [], [detail]);
  const examAssignments = useMemo(() => detail?.examAssignments ?? [], [detail]);

  const filteredSessions = useMemo(() => {
    return allSessions.filter((s) => {
      if (academyFilter !== "all" && fromDbAcademySlug(s.academy) !== academyFilter) {
        return false;
      }
      if (identityFilter !== "all" && s.advisor_identity_id !== identityFilter) {
        return false;
      }
      return true;
    });
  }, [allSessions, academyFilter, identityFilter]);

  // Evaluations aggregation (Tarea 3)
  const evaluationStats = useMemo(() => {
    const scoredSessions = filteredSessions.filter((s) => s.overall_score !== null);
    const avgScore =
      scoredSessions.length > 0
        ? Number(
            (
              scoredSessions.reduce((sum, s) => sum + (s.overall_score ?? 0), 0) /
              scoredSessions.length
            ).toFixed(1),
          )
        : null;

    const metCriteria: Array<{ label: string; score: number; date: string; academy: string }> = [];
    const missedCriteria: Array<{
      label: string;
      score: number;
      suggestion: string | null;
      date: string;
      academy: string;
    }> = [];
    const recommendations: string[] = [];

    for (const s of filteredSessions) {
      const academyLabel =
        ACADEMY_LABEL_BY_ID[fromDbAcademySlug(s.academy)] ?? s.academy.toUpperCase();
      for (const item of s.evaluation) {
        const label =
          item.label ||
          (item.criterionId ? CRITERION_LABEL_MAP[item.criterionId] : undefined) ||
          humanizeId(item.criterionId);
        const score = typeof item.score === "number" ? Math.round(item.score) : null;
        if (score === null) continue;
        if (score >= 70) {
          metCriteria.push({ label, score, date: s.date_label, academy: academyLabel });
        } else {
          missedCriteria.push({
            label,
            score,
            suggestion: item.suggestion ?? null,
            date: s.date_label,
            academy: academyLabel,
          });
        }
      }
      for (const imp of s.improvements) {
        if (typeof imp === "string" && imp.trim()) {
          recommendations.push(imp.trim());
        } else if (typeof imp === "object" && imp !== null && imp.tryThis) {
          recommendations.push(imp.tryThis);
        }
      }
    }

    const filteredExams = examAssignments.filter(
      (ex) => academyFilter === "all" || fromDbAcademySlug(ex.academy) === academyFilter,
    );
    const pendingExams = filteredExams.filter((ex) => ex.status === "pending");
    const completedExams = filteredExams.filter((ex) => ex.status !== "pending");
    const filteredCerts = certifications.filter(
      (c) => academyFilter === "all" || fromDbAcademySlug(c.academy) === academyFilter,
    );

    return {
      avgScore,
      metCriteria: metCriteria.slice(0, 12),
      missedCriteria: missedCriteria.slice(0, 12),
      recommendations: Array.from(new Set(recommendations)).slice(0, 8),
      pendingExams,
      completedExams,
      filteredCerts,
    };
  }, [filteredSessions, examAssignments, certifications, academyFilter]);

  const displayName = getDisplayUserName(user);
  const isAdmin = user.rol.trim().toLowerCase() === "administrador";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-win-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Gestión de ${user.correo}`}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-4xl flex-col border-l border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-md border-b border-line bg-white px-2xl py-lg">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-xs">
              <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                RFC-0052 · Cuenta genérica
              </p>
              <Badge tone={user.estado.toLowerCase() === "activo" ? "ready" : "failed"}>
                {user.estado}
              </Badge>
              <Badge tone={isAdmin ? "dark" : "orange"}>{user.rol}</Badge>
              {!user.primer_ingreso_completado ? (
                <Badge tone="info">Pendiente de completar</Badge>
              ) : null}
            </div>
            <h2 className="mt-2xs truncate text-h3 text-ink">{user.correo}</h2>
            <p className="text-meta text-ink-muted">
              {displayName === "Sin registrar"
                ? "Sin datos de asesor registrados actualmente"
                : `${displayName} · ${user.tipo_documento}: ${user.numero_documento ?? "—"} · ${user.equipo || "Sin equipo"}`}
            </p>
          </div>

          <div className="flex items-center gap-xs">
            {!isAdmin ? (
              <Button
                variant="secondary"
                size="sm"
                icon={<RotateCcw aria-hidden="true" className="size-3.5" />}
                onClick={() => onRequestReset(user)}
              >
                Reiniciar perfil
              </Button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel"
              className="flex size-9 cursor-pointer items-center justify-center rounded-pill border border-line bg-white text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </header>

        {/* Tabs */}
        <nav className="flex flex-wrap items-center gap-xs border-b border-line bg-white/80 px-2xl py-xs">
          <button
            type="button"
            onClick={() => setTab("perfil")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2xs rounded-pill px-md py-2xs text-meta font-medium transition-colors",
              tab === "perfil"
                ? "bg-win-orange text-white"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            <UserCog aria-hidden="true" className="size-4" />
            <span>Perfil y Gestión</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("practicas")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2xs rounded-pill px-md py-2xs text-meta font-medium transition-colors",
              tab === "practicas"
                ? "bg-win-orange text-white"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            <BookOpen aria-hidden="true" className="size-4" />
            <span>Prácticas ({detail ? allSessions.length : user.practiceStats.totalSessions})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("evaluaciones")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2xs rounded-pill px-md py-2xs text-meta font-medium transition-colors",
              tab === "evaluaciones"
                ? "bg-win-orange text-white"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            <ClipboardCheck aria-hidden="true" className="size-4" />
            <span>Evaluaciones</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("auditoria")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2xs rounded-pill px-md py-2xs text-meta font-medium transition-colors",
              tab === "auditoria"
                ? "bg-win-orange text-white"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            <History aria-hidden="true" className="size-4" />
            <span>Auditoría ({auditLogs.length + academyHistory.length})</span>
          </button>
        </nav>

        {/* Shared filters for Prácticas & Evaluaciones */}
        {(tab === "practicas" || tab === "evaluaciones") ? (
          <div className="flex flex-wrap items-center gap-sm border-b border-line bg-surface-muted/60 px-2xl py-xs">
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
              aria-label="Filtrar por identidad histórica"
              value={identityFilter}
              onChange={(e) => setIdentityFilter(e.target.value)}
              className="h-(--control-xs) rounded-pill border border-line-strong bg-white px-md text-meta text-ink outline-none focus:border-win-orange"
            >
              <option value="all">Todos los asesores históricos ({allSessions.length})</option>
              {advisorIdentities.map((ident) => {
                const name = `${ident.nombres} ${ident.apellidos}`.trim() || "Sin nombre";
                return (
                  <option key={ident.id} value={ident.id}>
                    {name} ({ident.status === "active" ? "Actual" : "Archivado"} · {ident.sessionsCount} prácticas)
                  </option>
                );
              })}
            </select>
          </div>
        ) : null}

        {/* Alerts */}
        {(error || feedback) ? (
          <div className="px-2xl pt-md">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-sm rounded-card border border-tint-failed-ink/25 bg-tint-failed-bg px-md py-sm text-meta text-tint-failed-ink"
              >
                <AlertTriangle aria-hidden="true" className="mt-[2px] size-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}
            {feedback ? (
              <div
                role="status"
                className="flex items-start gap-sm rounded-card border border-tint-ready-ink/25 bg-tint-ready-bg px-md py-sm text-meta text-tint-ready-ink"
              >
                <CheckCircle2 aria-hidden="true" className="mt-[2px] size-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-2xl py-lg">
          {tab === "perfil" ? (
            <div className="flex flex-col gap-lg">
              <form onSubmit={(e) => void handleSaveUser(e)} className="flex flex-col gap-lg">
                <div className="rounded-card border border-line bg-white p-lg">
                  <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                    Datos del perfil activo
                  </p>
                  <p className="mt-3xs text-meta text-ink-muted">
                    Último acceso Supabase Auth:{" "}
                    <strong className="text-ink">{formatDateTime(user.lastSignInAt)}</strong>
                  </p>

                  <div className="mt-md grid grid-cols-2 gap-md max-[600px]:grid-cols-1">
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-nombres">
                        Nombres
                      </label>
                      <input
                        id="edit-nombres"
                        type="text"
                        value={nombres}
                        onChange={(e) => setNombres(e.target.value)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      />
                    </div>
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-apellidos">
                        Apellidos
                      </label>
                      <input
                        id="edit-apellidos"
                        type="text"
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      />
                    </div>
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-tipo-doc">
                        Tipo de documento
                      </label>
                      <select
                        id="edit-tipo-doc"
                        value={tipoDocumento}
                        onChange={(e) => setTipoDocumento(e.target.value as DocumentTypeLabel)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      >
                        <option value="DNI">DNI</option>
                        <option value="CE">CE</option>
                        <option value="PTP">PTP</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-num-doc">
                        Número de documento
                      </label>
                      <input
                        id="edit-num-doc"
                        type="text"
                        value={numeroDocumento}
                        onChange={(e) => setNumeroDocumento(e.target.value)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      />
                    </div>
                    <div className="col-span-2 max-[600px]:col-span-1">
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-cargo">
                        Cargo
                      </label>
                      <input
                        id="edit-cargo"
                        type="text"
                        value={cargo}
                        onChange={(e) => setCargo(e.target.value)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      />
                    </div>
                  </div>

                  <label className="mt-md flex cursor-pointer items-center gap-xs text-meta text-ink">
                    <input
                      type="checkbox"
                      checked={primerIngreso}
                      onChange={(e) => setPrimerIngreso(e.target.checked)}
                      className="size-4 accent-win-orange"
                    />
                    <span>Primer ingreso completado</span>
                  </label>
                </div>

                <div className="rounded-card border border-line bg-white p-lg">
                  <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                    Rol, Estado, Equipo, Supervisor y Academias
                  </p>
                  <div className="mt-md">
                    <label className="block text-meta font-semibold text-ink" htmlFor="edit-academia">
                      Academia principal
                    </label>
                    <select
                      id="edit-academia"
                      value={academiaPrincipal}
                      onChange={(e) => handlePrimaryAcademyChange(e.target.value as AcademySlug)}
                      className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                    >
                      {VALID_ACADEMY_SLUGS.map((slug) => (
                        <option key={slug} value={slug}>
                          {ACADEMY_LABEL_BY_ID[slug]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-md grid grid-cols-2 gap-md max-[600px]:grid-cols-1">
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-rol">
                        Rol corporativo
                      </label>
                      <select
                        id="edit-rol"
                        value={rol}
                        onChange={(e) => setRol(e.target.value as CorporateRoleLabel)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      >
                        <option value="Asesor">Asesor</option>
                        <option value="Supervisor">Supervisor</option>
                        <option value="Administrador">Administrador</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-estado">
                        Estado de cuenta
                      </label>
                      <select
                        id="edit-estado"
                        value={estado}
                        onChange={(e) => setEstado(e.target.value as CorporateStatusLabel)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      >
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-md grid grid-cols-2 gap-md max-[600px]:grid-cols-1">
                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-team">
                        Equipo asignado
                      </label>
                      <select
                        id="edit-team"
                        value={teamId}
                        onChange={(e) => setTeamId(e.target.value)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      >
                        <option value="">Sin equipo asignado</option>
                        {teams
                          .filter((t) => t.active || t.id === user.team_id)
                          .map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                              {!t.active ? " (inactivo)" : ""}
                            </option>
                          ))}
                      </select>
                      <p className="mt-3xs text-micro text-ink-muted">
                        Actual: <strong className="text-ink">{user.equipo || "Sin equipo"}</strong>
                      </p>
                    </div>

                    <div>
                      <label className="block text-meta font-semibold text-ink" htmlFor="edit-supervisor">
                        Supervisor asignado
                      </label>
                      <select
                        id="edit-supervisor"
                        value={supervisorAuthUserId}
                        onChange={(e) => setSupervisorAuthUserId(e.target.value)}
                        className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                      >
                        <option value="">Sin supervisor asignado</option>
                        {supervisors
                          .filter((s) => s.auth_user_id !== user.auth_user_id)
                          .map((s) => (
                            <option key={s.auth_user_id} value={s.auth_user_id}>
                              {s.name} ({s.correo})
                            </option>
                          ))}
                      </select>
                      <p className="mt-3xs text-micro text-ink-muted">
                        {supervisors.length === 0
                          ? "No hay cuentas activas con rol Supervisor registradas."
                          : `Actual: ${user.supervisor_name ?? "Sin supervisor"}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-md">
                    <p className="text-meta font-semibold text-ink">Academias habilitadas</p>
                    <div className="mt-2xs flex flex-wrap gap-sm">
                      {VALID_ACADEMY_SLUGS.map((slug) => {
                        const checked = academiasHabilitadas.includes(slug);
                        const isPrimary = slug === academiaPrincipal;
                        return (
                          <label
                            key={slug}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-xs rounded-pill border px-md py-2xs text-meta transition-colors",
                              checked
                                ? "border-win-orange bg-tint-orange-bg text-ink"
                                : "border-line bg-white text-ink-muted",
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={isPrimary}
                              onChange={() => toggleEnabledAcademy(slug)}
                              className="accent-win-orange"
                            />
                            <span>{ACADEMY_LABEL_BY_ID[slug]}</span>
                            {isPrimary ? <span className="text-micro">(principal)</span> : null}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-md">
                    <label className="block text-meta font-semibold text-ink" htmlFor="edit-reason">
                      Motivo del cambio (auditoría)
                    </label>
                    <input
                      id="edit-reason"
                      type="text"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Ej. Reasignación de cohorte ATC"
                      className="mt-2xs w-full rounded-lg border border-line bg-white px-md py-sm text-body text-ink outline-none focus:border-win-orange"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-sm">
                  {!isAdmin ? (
                    <Button
                      type="button"
                      variant="secondary"
                      icon={<RotateCcw aria-hidden="true" className="size-4" />}
                      onClick={() => onRequestReset(user)}
                    >
                      Reiniciar perfil del asesor
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-2xs text-micro text-ink-muted">
                      <ShieldCheck aria-hidden="true" className="size-4" /> Cuenta Administrador protegida
                    </span>
                  )}
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={saving}
                    icon={<Save aria-hidden="true" className="size-4" />}
                  >
                    {saving ? "Guardando..." : "Guardar cambios"}
                  </Button>
                </div>
              </form>

              {/* Historical advisor identities */}
              <div className="rounded-card border border-line bg-white p-lg">
                <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                  <Users aria-hidden="true" className="size-3.5" /> Identidades históricas de esta cuenta (
                  {advisorIdentities.length})
                </p>
                {advisorIdentities.length === 0 ? (
                  <p className="mt-sm text-meta text-ink-muted">
                    Aún no hay identidades históricas archivadas para esta cuenta.
                  </p>
                ) : (
                  <ul className="mt-md flex flex-col gap-xs">
                    {advisorIdentities.map((ident) => (
                      <li
                        key={ident.id}
                        className="flex flex-wrap items-center justify-between gap-sm rounded-lg border border-line bg-surface-muted p-sm text-meta"
                      >
                        <div>
                          <p className="font-semibold text-ink">
                            {`${ident.nombres} ${ident.apellidos}`.trim() || "Sin nombre"}{" "}
                            <Badge tone={ident.status === "active" ? "ready" : "neutral"}>
                              {ident.status === "active" ? "Actual" : "Archivado"}
                            </Badge>
                          </p>
                          <p className="text-micro text-ink-muted">
                            {ident.tipo_documento}: {ident.numero_documento ?? "—"} ·{" "}
                            {ACADEMY_LABEL_BY_ID[fromDbAcademySlug(ident.academia_principal)]} ·{" "}
                            {ident.equipo || "Sin equipo"}
                          </p>
                        </div>
                        <div className="flex items-center gap-xs">
                          <Badge tone={scoreBadgeTone(ident.avgScore)}>
                            {ident.sessionsCount} prácticas
                            {ident.avgScore !== null ? ` · ${ident.avgScore}%` : ""}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setIdentityFilter(ident.id);
                              setTab("practicas");
                            }}
                          >
                            Ver
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : tab === "practicas" ? (
            <div className="flex flex-col gap-md">
              <div className="grid grid-cols-4 gap-sm max-[640px]:grid-cols-2">
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Prácticas</p>
                  <p className="mt-3xs text-h3 text-ink">{filteredSessions.length}</p>
                </div>
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Promedio</p>
                  <p className="mt-3xs text-h3 text-ink">
                    {evaluationStats.avgScore !== null ? `${evaluationStats.avgScore}%` : "—"}
                  </p>
                </div>
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Resueltas</p>
                  <p className="mt-3xs text-h3 text-ink">
                    {
                      filteredSessions.filter(
                        (s) => s.outcome === "resolved" || s.outcome === "closed",
                      ).length
                    }
                  </p>
                </div>
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Tiempo total</p>
                  <p className="mt-3xs text-h3 text-ink">
                    {formatDurationSeconds(
                      filteredSessions.reduce((acc, s) => acc + s.duration_sec, 0),
                    )}
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="rounded-card border border-line bg-white p-xl text-center text-meta text-ink-muted">
                  Cargando prácticas desde Supabase...
                </div>
              ) : filteredSessions.length === 0 ? (
                <div className="rounded-card border border-dashed border-line-strong bg-white p-2xl text-center">
                  <BookOpen aria-hidden="true" className="mx-auto size-8 text-ink-muted/60" />
                  <p className="mt-sm text-body font-medium text-ink">Sin prácticas para este filtro</p>
                  <p className="mt-3xs text-meta text-ink-muted">
                    Los registros históricos se conservan intactos tras cada reinicio.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-sm">
                  {filteredSessions.map((session) => (
                    <PracticeSessionCard
                      key={session.id}
                      session={session}
                      expanded={expandedSessionId === session.id}
                      onToggle={() =>
                        setExpandedSessionId((prev) =>
                          prev === session.id ? null : session.id,
                        )
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          ) : tab === "evaluaciones" ? (
            <div className="flex flex-col gap-lg">
              <div className="grid grid-cols-4 gap-sm max-[640px]:grid-cols-2">
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Promedio</p>
                  <p className="mt-3xs text-h3 text-ink">
                    {evaluationStats.avgScore !== null ? `${evaluationStats.avgScore}%` : "—"}
                  </p>
                </div>
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Realizadas</p>
                  <p className="mt-3xs text-h3 text-ink">
                    {evaluationStats.completedExams.length +
                      filteredSessions.filter((s) => s.overall_score !== null).length}
                  </p>
                </div>
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Pendientes</p>
                  <p className="mt-3xs text-h3 text-ink">{evaluationStats.pendingExams.length}</p>
                </div>
                <div className="rounded-card border border-line bg-white p-md">
                  <p className="text-micro uppercase text-ink-muted">Certificaciones</p>
                  <p className="mt-3xs text-h3 text-ink">{evaluationStats.filteredCerts.length}</p>
                </div>
              </div>

              {/* Pendientes */}
              <div className="rounded-card border border-line bg-white p-lg">
                <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                  Evaluaciones pendientes ({evaluationStats.pendingExams.length})
                </p>
                {evaluationStats.pendingExams.length === 0 ? (
                  <p className="mt-xs text-meta text-ink-muted">No hay evaluaciones pendientes.</p>
                ) : (
                  <ul className="mt-sm flex flex-col gap-xs">
                    {evaluationStats.pendingExams.map((exam) => (
                      <li
                        key={exam.id}
                        className="flex flex-wrap items-center justify-between gap-sm rounded-lg border border-line bg-surface-muted p-sm text-meta"
                      >
                        <div>
                          <p className="font-medium text-ink">{exam.title}</p>
                          <p className="text-micro text-ink-muted">
                            {ACADEMY_LABEL_BY_ID[fromDbAcademySlug(exam.academy)]} · Hostilidad{" "}
                            {exam.hostility_level}/7
                          </p>
                        </div>
                        <Badge tone="progress">Pendiente</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Criterios cumplidos vs incumplidos */}
              <div className="grid grid-cols-2 gap-md max-[720px]:grid-cols-1">
                <div className="rounded-card border border-line bg-white p-lg">
                  <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-tint-ready-ink">
                    <CheckCircle2 aria-hidden="true" className="size-3.5" /> Criterios cumplidos (≥ 70%)
                  </p>
                  {evaluationStats.metCriteria.length === 0 ? (
                    <p className="mt-xs text-meta text-ink-muted">Sin registros suficientes.</p>
                  ) : (
                    <ul className="mt-sm flex flex-col gap-xs">
                      {evaluationStats.metCriteria.map((c, i) => (
                        <li
                          key={`met-${i}`}
                          className="flex items-center justify-between gap-sm rounded-lg bg-tint-ready-bg/45 px-sm py-xs text-micro"
                        >
                          <span className="text-ink">
                            <strong>{c.label}</strong> · {c.academy}
                          </span>
                          <Badge tone="ready">{c.score}%</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-card border border-line bg-white p-lg">
                  <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-tint-failed-ink">
                    <XCircle aria-hidden="true" className="size-3.5" /> Criterios incumplidos (&lt; 70%)
                  </p>
                  {evaluationStats.missedCriteria.length === 0 ? (
                    <p className="mt-xs text-meta text-ink-muted">Sin criterios incumplidos registrados.</p>
                  ) : (
                    <ul className="mt-sm flex flex-col gap-xs">
                      {evaluationStats.missedCriteria.map((c, i) => (
                        <li
                          key={`miss-${i}`}
                          className="rounded-lg bg-tint-failed-bg/45 px-sm py-xs text-micro"
                        >
                          <div className="flex items-center justify-between gap-sm">
                            <span className="font-semibold text-ink">
                              {c.label} · {c.academy}
                            </span>
                            <Badge tone="failed">{c.score}%</Badge>
                          </div>
                          {c.suggestion ? (
                            <p className="mt-3xs text-ink-muted">{c.suggestion}</p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Recomendaciones */}
              {evaluationStats.recommendations.length > 0 ? (
                <div className="rounded-card border border-line bg-white p-lg">
                  <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                    <Sparkles aria-hidden="true" className="size-3.5" /> Recomendaciones acumuladas
                  </p>
                  <ul className="mt-sm list-disc space-y-xs pl-lg text-meta text-ink">
                    {evaluationStats.recommendations.map((rec, i) => (
                      <li key={`rec-${i}`}>{rec}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Certificaciones */}
              <div className="rounded-card border border-line bg-white p-lg">
                <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                  <Award aria-hidden="true" className="size-3.5" /> Certificaciones (
                  {evaluationStats.filteredCerts.length})
                </p>
                {evaluationStats.filteredCerts.length === 0 ? (
                  <p className="mt-xs text-meta text-ink-muted">
                    No hay certificaciones emitidas para esta cuenta en la academia seleccionada.
                  </p>
                ) : (
                  <ul className="mt-sm flex flex-col gap-xs">
                    {evaluationStats.filteredCerts.map((cert) => (
                      <li
                        key={cert.id}
                        className="flex flex-wrap items-center justify-between gap-sm rounded-lg border border-line bg-surface-muted p-sm text-meta"
                      >
                        <div>
                          <p className="font-semibold text-ink">{cert.name}</p>
                          <p className="text-micro text-ink-muted">
                            {cert.academy_label} · Nivel: {cert.level}
                            {cert.advisor_full_name_snapshot
                              ? ` · Asesor: ${cert.advisor_full_name_snapshot}`
                              : ""}
                          </p>
                        </div>
                        <Badge tone={cert.status === "Aprobada" ? "ready" : "neutral"}>
                          {cert.status}
                          {cert.score !== null ? ` · ${cert.score}%` : ""}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-lg">
              <div className="rounded-card border border-line bg-white p-lg">
                <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                  Registro de auditoría administrativa ({auditLogs.length})
                </p>
                {auditLogs.length === 0 ? (
                  <p className="mt-sm text-meta text-ink-muted">
                    No hay eventos de auditoría registrados para esta cuenta aún.
                  </p>
                ) : (
                  <ul className="mt-md flex flex-col gap-sm">
                    {auditLogs.map((log) => (
                      <li
                        key={log.id}
                        className="rounded-lg border border-line bg-surface-muted p-sm text-meta"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-xs">
                          <Badge tone={log.action === "reset_profile" ? "orange" : "info"}>
                            {AUDIT_ACTION_LABEL_MAP[log.action] ?? log.action}
                          </Badge>
                          <span className="text-micro text-ink-muted">
                            {formatDateTime(log.created_at)}
                          </span>
                        </div>
                        <p className="mt-3xs text-micro text-ink">
                          <strong>Responsable:</strong> {log.admin_email ?? "admin"}
                        </p>
                        {typeof log.details?.previousAdvisor === "string" ? (
                          <p className="mt-3xs text-micro text-ink-muted">
                            Asesor archivado: {log.details.previousAdvisor}
                          </p>
                        ) : null}
                        {"previousTeam" in (log.details ?? {}) || "newTeam" in (log.details ?? {}) ? (
                          <p className="mt-3xs text-micro text-ink-muted">
                            <strong>Equipo:</strong>{" "}
                            {typeof log.details?.previousTeam === "string" && log.details.previousTeam
                              ? log.details.previousTeam
                              : "Sin equipo"}{" "}
                            →{" "}
                            {typeof log.details?.newTeam === "string" && log.details.newTeam
                              ? log.details.newTeam
                              : "Sin equipo"}
                          </p>
                        ) : null}
                        {"previousSupervisorName" in (log.details ?? {}) ||
                        "newSupervisorName" in (log.details ?? {}) ? (
                          <p className="mt-3xs text-micro text-ink-muted">
                            <strong>Supervisor:</strong>{" "}
                            {typeof log.details?.previousSupervisorName === "string" &&
                            log.details.previousSupervisorName
                              ? log.details.previousSupervisorName
                              : "Sin supervisor"}{" "}
                            →{" "}
                            {typeof log.details?.newSupervisorName === "string" &&
                            log.details.newSupervisorName
                              ? log.details.newSupervisorName
                              : "Sin supervisor"}
                          </p>
                        ) : null}
                        {typeof log.details?.reason === "string" ? (
                          <p className="mt-3xs text-micro text-ink-muted">
                            Motivo: {log.details.reason}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-card border border-line bg-white p-lg">
                <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                  Historial de cambios de academia ({academyHistory.length})
                </p>
                {academyHistory.length === 0 ? (
                  <p className="mt-sm text-meta text-ink-muted">
                    Sin cambios de academia registrados.
                  </p>
                ) : (
                  <ul className="mt-md flex flex-col gap-sm">
                    {academyHistory.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-line bg-surface-muted p-sm text-meta"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-xs">
                          <span className="font-medium text-ink">
                            {item.previous_academy ?? "—"} → {item.new_academy}
                          </span>
                          <span className="text-micro text-ink-muted">
                            {formatDateTime(item.created_at)}
                          </span>
                        </div>
                        <p className="mt-3xs text-micro text-ink-muted">
                          Por: {item.changed_by_email ?? "sistema"} ·{" "}
                          {item.reason ?? "Actualización administrativa"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PracticeSessionCard({
  session,
  expanded,
  onToggle,
}: {
  session: AdminPracticeSessionRow;
  expanded: boolean;
  onToggle: () => void;
}) {
  const academyLabel =
    ACADEMY_LABEL_BY_ID[fromDbAcademySlug(session.academy)] ?? session.academy.toUpperCase();
  const outcomeLabel = OUTCOME_LABEL_MAP[session.outcome] ?? session.outcome;
  const scenarioLabel = humanizeId(session.scenario_id ?? session.persona_id);

  return (
    <article className="overflow-hidden rounded-card border border-line bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-md px-lg py-md text-left transition-colors hover:bg-surface-muted/60"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-xs">
            <Badge tone="orange">{academyLabel}</Badge>
            <Badge tone={session.mode === "exam" ? "dark" : "neutral"}>
              {session.mode === "exam" ? "Examen" : "Entrenamiento"}
            </Badge>
            <Badge tone={outcomeBadgeTone(session.outcome)}>{outcomeLabel}</Badge>
            <span className="inline-flex items-center gap-3xs text-micro text-ink-muted">
              <CalendarClock aria-hidden="true" className="size-3.5" />
              {session.date_label || formatDateTime(session.created_at)}
            </span>
            <span className="inline-flex items-center gap-3xs text-micro text-ink-muted">
              <Clock aria-hidden="true" className="size-3.5" />
              {formatDurationSeconds(session.duration_sec)}
            </span>
          </div>
          <p className="mt-xs truncate text-body font-semibold text-ink">{scenarioLabel}</p>
          {session.advisor_full_name_snapshot ? (
            <p className="mt-3xs text-micro text-ink-muted">
              Identidad histórica: <strong className="text-ink">{session.advisor_full_name_snapshot}</strong>
              {session.advisor_document_snapshot ? ` · ${session.advisor_document_snapshot}` : ""}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-sm">
          <Badge tone={scoreBadgeTone(session.overall_score)}>
            {session.overall_score !== null ? `${Math.round(session.overall_score)}%` : "S/N"}
          </Badge>
          {expanded ? (
            <ChevronUp aria-hidden="true" className="size-4 text-ink-muted" />
          ) : (
            <ChevronDown aria-hidden="true" className="size-4 text-ink-muted" />
          )}
        </div>
      </button>

      {expanded ? (
        <div className="flex flex-col gap-lg border-t border-line bg-surface-muted/40 p-lg">
          <p className="text-micro text-ink-muted">
            Reporte ID: <code className="text-ink">{session.id}</code> · Registrado:{" "}
            {formatDateTime(session.created_at)}
          </p>

          {session.evaluation.length > 0 ? (
            <div>
              <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                <Sparkles aria-hidden="true" className="size-3.5" /> Evaluación por criterio
              </p>
              <div className="mt-sm grid grid-cols-1 gap-xs">
                {session.evaluation.map((item, index) => {
                  const label =
                    item.label ||
                    (item.criterionId ? CRITERION_LABEL_MAP[item.criterionId] : undefined) ||
                    humanizeId(item.criterionId ?? `Criterio ${index + 1}`);
                  const score = typeof item.score === "number" ? Math.round(item.score) : null;
                  return (
                    <div
                      key={`${session.id}-ev-${index}`}
                      className="rounded-lg border border-line bg-white p-sm"
                    >
                      <div className="flex items-center justify-between gap-sm">
                        <span className="text-meta font-semibold text-ink">{label}</span>
                        <Badge tone={scoreBadgeTone(score)}>
                          {score !== null ? `${score}%` : "—"}
                        </Badge>
                      </div>
                      {item.evidence ? (
                        <p className="mt-2xs text-micro text-ink-muted">
                          <strong>Evidencia:</strong> {item.evidence}
                        </p>
                      ) : null}
                      {item.suggestion ? (
                        <p className="mt-3xs text-micro text-ink">
                          <strong>Sugerencia:</strong> {item.suggestion}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {session.improvements.length > 0 ? (
            <div>
              <p className="text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
                Oportunidades de mejora
              </p>
              <ul className="mt-sm flex flex-col gap-xs">
                {session.improvements.map((imp, index) => (
                  <li
                    key={`${session.id}-imp-${index}`}
                    className="rounded-lg border border-line bg-white p-sm text-meta"
                  >
                    {typeof imp === "string" ? (
                      <p className="text-ink">{imp}</p>
                    ) : (
                      <>
                        {imp.instead ? (
                          <p className="text-micro text-tint-failed-ink">
                            <strong>Evitar:</strong> {imp.instead}
                          </p>
                        ) : null}
                        {imp.tryThis ? (
                          <p className="mt-3xs text-micro text-tint-ready-ink">
                            <strong>Intentar:</strong> {imp.tryThis}
                          </p>
                        ) : null}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p className="flex items-center gap-2xs text-micro font-semibold uppercase tracking-eyebrow text-win-orange-deep">
              <MessageSquareText aria-hidden="true" className="size-3.5" /> Transcripción (
              {session.transcripts.length} turnos)
            </p>
            {session.transcripts.length === 0 ? (
              <p className="mt-xs text-meta text-ink-muted">
                No se registró transcripción para esta sesión.
              </p>
            ) : (
              <div className="mt-sm flex max-h-72 flex-col gap-xs overflow-y-auto rounded-lg border border-line bg-white p-sm">
                {session.transcripts.map((turn, index) => {
                  const isAdvisor =
                    String(turn.speaker ?? "").toLowerCase() === "advisor" ||
                    String(turn.speaker ?? "").toLowerCase() === "asesor";
                  return (
                    <div
                      key={`${session.id}-tr-${index}`}
                      className={cn(
                        "max-w-[88%] rounded-lg px-sm py-xs text-meta",
                        isAdvisor
                          ? "self-end bg-tint-orange-bg text-ink"
                          : "self-start bg-surface-muted text-ink",
                      )}
                    >
                      <p className="text-micro font-semibold text-ink-muted">
                        {isAdvisor ? "Asesor" : "Cliente IA"}
                        {typeof turn.at === "number"
                          ? ` · ${formatDurationSeconds(turn.at)}`
                          : ""}
                      </p>
                      <p className="mt-3xs whitespace-pre-wrap">{turn.text ?? ""}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
}
