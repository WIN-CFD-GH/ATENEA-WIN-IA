import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import { validateScenarioInput } from "@/lib/domain/admin-scenarios";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function requireStrictAdmin(request: Request) {
  if (supabaseConfigured()) {
    const serverClient = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await serverClient.auth.getUser();
    if (error || !user) {
      return {
        ok: false as const,
        response: Response.json(
          { error: "No autenticado." },
          { status: 401, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
  }
  return requireAdminDatabaseAccess(request);
}

export async function GET(request: Request): Promise<Response> {
  const auth = await requireStrictAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const scenarios = await getScenarioRepository().list();
    return Response.json({ scenarios }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Error al consultar escenarios." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireStrictAdmin(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido." }, { status: 400 });
  }

  const parsed = validateScenarioInput(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message }, { status: 400 });
  }

  try {
    const scenario = await getScenarioRepository().create(parsed.data);
    try {
      await auth.db.from("admin_audit_logs").insert({
        actor_auth_user_id: auth.actor.authUserId,
        actor_email: auth.actor.email,
        action: "create_scenario",
        details: { scenario_id: scenario.id, name: scenario.name, academy: scenario.academy },
      });
    } catch {
      // Auditoría no bloqueante
    }
    return Response.json({ scenario }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "No se pudo guardar el escenario." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
