import { isValidRole, type RoleId } from "@/lib/auth/roles";

export type ServerAuthContext = {
  userId: string | null;
  role: RoleId;
  enforced: boolean;
};

export type RoleGuardResult =
  | { ok: true; auth: ServerAuthContext }
  | { ok: false; response: Response };

/**
 * Mecanismo centralizado de autorización server-side para APIs (RFC-0039).
 *
 * En modo pre-Supabase (`SUPABASE_AUTH_ENFORCED !== "true"`), conserva el
 * comportamiento actual sin bloquear llamadas locales/demo. Al activar Supabase Auth
 * (Fase T3), leerá la sesión HTTP-only desde `@supabase/ssr` y validará el rol real.
 */
export async function requireRole(
  request: Request,
  allowedRoles: readonly RoleId[],
): Promise<RoleGuardResult> {
  const enforced = process.env.SUPABASE_AUTH_ENFORCED === "true";
  const headerRole = request.headers.get("x-atenea-role");
  const role: RoleId = isValidRole(headerRole) ? headerRole : "administrador";

  if (!enforced) {
    return { ok: true, auth: { userId: null, role, enforced: false } };
  }

  if (!allowedRoles.includes(role)) {
    return {
      ok: false,
      response: Response.json(
        { error: "No autorizado para ejecutar esta operación." },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  return { ok: true, auth: { userId: null, role, enforced: true } };
}

export function requireAdmin(request: Request): Promise<RoleGuardResult> {
  return requireRole(request, ["administrador"]);
}

export function requireSupervisor(request: Request): Promise<RoleGuardResult> {
  return requireRole(request, ["supervisor", "administrador"]);
}
