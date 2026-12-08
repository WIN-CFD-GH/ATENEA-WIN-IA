"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  DEFAULT_ACADEMY,
  canAccessAcademy as canAccessAcademyHelper,
  isValidAcademy,
  normalizeAcademiesList,
  normalizeAcademy,
  type AcademyId,
  type ExamAssignmentItem,
} from "@/lib/auth/academies";
import {
  DEFAULT_ROLE,
  ROLES,
  hasPermission,
  isValidRole,
  type PermissionKey,
  type RoleDefinition,
  type RoleId,
} from "@/lib/auth/roles";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";

export type { ExamAssignmentItem };

const STORAGE_KEY = "atenea.activeRole";
const ROLE_EVENT = "atenea:role-change";
const ACADEMY_STORAGE_KEY = "atenea.demoAcademy";
const ACADEMY_EVENT = "atenea:academy-change";

type RoleContextValue = {
  role: RoleId;
  roleDef: RoleDefinition;
  setRole: (role: RoleId) => void;
  can: (permission: PermissionKey) => boolean;
  isAuthenticated: boolean;
  userId: string | null;
  userEmail: string | null;
  fullName: string | null;
  advisorId: string | null;
  primerIngresoCompletado: boolean;
  academiaPrincipal: AcademyId;
  academiasHabilitadas: AcademyId[];
  setDemoAcademy: (academy: AcademyId) => void;
  canAccessAcademy: (academy: AcademyId) => boolean;
  examAssignments: ExamAssignmentItem[];
};

function mapCorporateRoleToRoleId(rol: unknown): RoleId | null {
  if (rol === "Administrador") return "administrador";
  if (rol === "Supervisor") return "supervisor";
  if (rol === "Asesor") return "asesor";
  if (isValidRole(rol)) return rol;
  return null;
}

const RoleContext = createContext<RoleContextValue | null>(null);

function subscribeRole(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(ROLE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ROLE_EVENT, callback);
  };
}

function getRoleSnapshot(): RoleId {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidRole(saved)) return saved;
  } catch {
    // Ignore storage access errors.
  }
  return DEFAULT_ROLE;
}

function getServerSnapshot(): RoleId {
  return DEFAULT_ROLE;
}

function subscribeDemoAcademy(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(ACADEMY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ACADEMY_EVENT, callback);
  };
}

function getDemoAcademySnapshot(): AcademyId {
  try {
    const saved = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
    if (isValidAcademy(saved)) return saved;
  } catch {
    // Ignore storage access errors.
  }
  return DEFAULT_ACADEMY;
}

function getDemoAcademyServerSnapshot(): AcademyId {
  return DEFAULT_ACADEMY;
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const localRole = useSyncExternalStore(subscribeRole, getRoleSnapshot, getServerSnapshot);
  const localDemoAcademy = useSyncExternalStore(
    subscribeDemoAcademy,
    getDemoAcademySnapshot,
    getDemoAcademyServerSnapshot,
  );
  const [authRole, setAuthRole] = useState<RoleId | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [advisorId, setAdvisorId] = useState<string | null>(null);
  const [primerIngresoCompletado, setPrimerIngresoCompletado] = useState<boolean>(true);
  const [authAcademiaPrincipal, setAuthAcademiaPrincipal] = useState<AcademyId | null>(null);
  const [authAcademiasHabilitadas, setAuthAcademiasHabilitadas] = useState<AcademyId[] | null>(null);
  const [examAssignments, setExamAssignments] = useState<ExamAssignmentItem[]>([]);

  useEffect(() => {
    if (!supabaseConfigured()) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function syncFromSupabase(uid: string | null, email: string | null) {
      if (!active) return;
      if (!uid) {
        setAuthRole(null);
        setUserId(null);
        setUserEmail(null);
        setFullName(null);
        setAdvisorId(null);
        setPrimerIngresoCompletado(true);
        setAuthAcademiaPrincipal(null);
        setAuthAcademiasHabilitadas(null);
        setExamAssignments([]);
        return;
      }

      setUserId(uid);
      setUserEmail(email);

      const [{ data: corporateUser }, { data: profile }, examsRes] = await Promise.all([
        supabase
          .from("users")
          .select("rol, primer_ingreso_completado, nombres, apellidos, academia_principal, academias_habilitadas")
          .eq("auth_user_id", uid)
          .maybeSingle(),
        supabase
          .from("profiles")
          .select("role, advisor_id, full_name")
          .eq("id", uid)
          .maybeSingle(),
        fetch("/api/exams", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : { exams: [] }))
          .catch(() => ({ exams: [] })),
      ]);

      if (!active) return;

      const mappedCorporateRole = mapCorporateRoleToRoleId(corporateUser?.rol);
      if (mappedCorporateRole) {
        setAuthRole(mappedCorporateRole);
        setPrimerIngresoCompletado(Boolean(corporateUser?.primer_ingreso_completado));
      } else if (profile && isValidRole(profile.role)) {
        setAuthRole(profile.role);
        setPrimerIngresoCompletado(true);
      } else {
        setAuthRole(null);
        setPrimerIngresoCompletado(true);
      }

      const combinedName = [corporateUser?.nombres, corporateUser?.apellidos]
        .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
        .join(" ")
        .trim();
      const fallbackProfileName =
        typeof profile?.full_name === "string" ? profile.full_name.trim() : "";
      setFullName(combinedName || fallbackProfileName || null);

      const principal = normalizeAcademy(corporateUser?.academia_principal);
      const enabled = normalizeAcademiesList(corporateUser?.academias_habilitadas, principal);
      setAuthAcademiaPrincipal(principal);
      setAuthAcademiasHabilitadas(enabled);

      setAdvisorId(typeof profile?.advisor_id === "string" ? profile.advisor_id : null);
      setExamAssignments(Array.isArray(examsRes?.exams) ? examsRes.exams : []);
    }

    void supabase.auth.getUser().then(({ data }) => {
      void syncFromSupabase(data.user?.id ?? null, data.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncFromSupabase(session?.user?.id ?? null, session?.user?.email ?? null);
    });

    function handleProfileUpdated() {
      void supabase.auth.getUser().then(({ data }) => {
        void syncFromSupabase(data.user?.id ?? null, data.user?.email ?? null);
      });
    }

    window.addEventListener("atenea:profile-updated", handleProfileUpdated);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener("atenea:profile-updated", handleProfileUpdated);
    };
  }, []);

  const role = authRole ?? localRole;
  const academiaPrincipal = userId !== null
    ? (authAcademiaPrincipal ?? DEFAULT_ACADEMY)
    : localDemoAcademy;
  const academiasHabilitadas = useMemo<AcademyId[]>(() => {
    if (userId !== null) {
      return authAcademiasHabilitadas ?? [academiaPrincipal];
    }
    return [localDemoAcademy];
  }, [userId, authAcademiasHabilitadas, academiaPrincipal, localDemoAcademy]);

  const setRole = useCallback((nextRole: RoleId) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextRole);
    } catch {
      // Ignore storage access errors.
    }
    window.dispatchEvent(new Event(ROLE_EVENT));
  }, []);

  const setDemoAcademy = useCallback((academy: AcademyId) => {
    try {
      window.localStorage.setItem(ACADEMY_STORAGE_KEY, academy);
    } catch {
      // Ignore storage access errors.
    }
    window.dispatchEvent(new Event(ACADEMY_EVENT));
  }, []);

  const can = useCallback(
    (permission: PermissionKey) => hasPermission(role, permission),
    [role],
  );

  const canAccessAcademy = useCallback(
    (academy: AcademyId) =>
      canAccessAcademyHelper(academiasHabilitadas, academy, role),
    [academiasHabilitadas, role],
  );

  const value = useMemo<RoleContextValue>(
    () => ({
      role,
      roleDef: ROLES[role],
      setRole,
      can,
      isAuthenticated: userId !== null,
      userId,
      userEmail,
      fullName,
      advisorId,
      primerIngresoCompletado,
      academiaPrincipal,
      academiasHabilitadas,
      setDemoAcademy,
      canAccessAcademy,
      examAssignments,
    }),
    [
      role,
      setRole,
      can,
      userId,
      userEmail,
      fullName,
      advisorId,
      primerIngresoCompletado,
      academiaPrincipal,
      academiasHabilitadas,
      setDemoAcademy,
      canAccessAcademy,
      examAssignments,
    ],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRole debe usarse dentro de RoleProvider");
  }
  return ctx;
}
