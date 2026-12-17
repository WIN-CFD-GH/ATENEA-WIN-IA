import "server-only";

import { requireAdmin } from "@/lib/auth/server-auth";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminActor = {
  authUserId: string | null;
  email: string | null;
};

export type AdminAccessResult =
  | {
      ok: true;
      actor: AdminActor;
      db: ReturnType<typeof createSupabaseAdminClient>;
    }
  | {
      ok: false;
      response: Response;
    };

/**
 * Verifies that the caller is an active Administrator and returns a Supabase client
 * capable of managing users and reviewing practice sessions across the organization.
 */
export async function requireAdminDatabaseAccess(request: Request): Promise<AdminAccessResult> {
  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    return {
      ok: false,
      response: Response.json(
        { error: "Supabase no está configurado en este entorno." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  const db = supabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : ((await createSupabaseServerClient()) as unknown as ReturnType<typeof createSupabaseAdminClient>);

  if (supabaseConfigured()) {
    try {
      const serverClient = await createSupabaseServerClient();
      const {
        data: { user },
      } = await serverClient.auth.getUser();

      if (user) {
        const { data: corporateRow } = await db
          .from("users")
          .select("rol, estado, correo")
          .eq("auth_user_id", user.id)
          .maybeSingle();

        const roleLower = String(corporateRow?.rol ?? "").trim().toLowerCase();
        const statusLower = String(corporateRow?.estado ?? "").trim().toLowerCase();

        if (!corporateRow || roleLower !== "administrador" || statusLower !== "activo") {
          return {
            ok: false,
            response: Response.json(
              { error: "Solo un administrador activo puede realizar esta operación." },
              { status: 403, headers: { "Cache-Control": "no-store" } },
            ),
          };
        }

        return {
          ok: true,
          actor: {
            authUserId: user.id,
            email: typeof corporateRow.correo === "string" ? corporateRow.correo : (user.email ?? null),
          },
          db,
        };
      }

      return {
        ok: false,
        response: Response.json(
          { error: "No autenticado." },
          { status: 401, headers: { "Cache-Control": "no-store" } },
        ),
      };
    } catch {
      return {
        ok: false,
        response: Response.json(
          { error: "No autenticado." },
          { status: 401, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
  }

  const guard = await requireAdmin(request);
  if (!guard.ok) {
    return { ok: false, response: guard.response };
  }

  return {
    ok: true,
    actor: {
      authUserId: guard.auth.userId,
      email: "admin@atenea",
    },
    db,
  };
}
