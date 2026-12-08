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

const STORAGE_KEY = "atenea.activeRole";
const ROLE_EVENT = "atenea:role-change";

type RoleContextValue = {
  role: RoleId;
  roleDef: RoleDefinition;
  setRole: (role: RoleId) => void;
  can: (permission: PermissionKey) => boolean;
  isAuthenticated: boolean;
  userId: string | null;
  userEmail: string | null;
  advisorId: string | null;
  primerIngresoCompletado: boolean;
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

export function RoleProvider({ children }: { children: ReactNode }) {
  const localRole = useSyncExternalStore(subscribeRole, getRoleSnapshot, getServerSnapshot);
  const [authRole, setAuthRole] = useState<RoleId | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [advisorId, setAdvisorId] = useState<string | null>(null);
  const [primerIngresoCompletado, setPrimerIngresoCompletado] = useState<boolean>(true);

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
        setAdvisorId(null);
        setPrimerIngresoCompletado(true);
        return;
      }

      setUserId(uid);
      setUserEmail(email);

      const [{ data: corporateUser }, { data: profile }] = await Promise.all([
        supabase
          .from("users")
          .select("rol, primer_ingreso_completado")
          .eq("auth_user_id", uid)
          .maybeSingle(),
        supabase
          .from("profiles")
          .select("role, advisor_id")
          .eq("id", uid)
          .maybeSingle(),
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
      setAdvisorId(typeof profile?.advisor_id === "string" ? profile.advisor_id : null);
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

  const setRole = useCallback((nextRole: RoleId) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextRole);
    } catch {
      // Ignore storage access errors.
    }
    window.dispatchEvent(new Event(ROLE_EVENT));
  }, []);

  const can = useCallback(
    (permission: PermissionKey) => hasPermission(role, permission),
    [role],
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
      advisorId,
      primerIngresoCompletado,
    }),
    [role, setRole, can, userId, userEmail, advisorId, primerIngresoCompletado],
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
