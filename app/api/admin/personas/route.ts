import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import { validateAiPersonaInput } from "@/lib/domain/ai-personas";
import { getPersonaRepository } from "@/lib/repositories/persona-repository";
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
    const personas = await getPersonaRepository().list();
    return Response.json({ personas }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Error al consultar Personas IA." },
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

  const parsed = validateAiPersonaInput(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message }, { status: 400 });
  }

  try {
    const persona = await getPersonaRepository().create(parsed.data);
    try {
      await auth.db.from("admin_audit_logs").insert({
        actor_auth_user_id: auth.actor.authUserId,
        actor_email: auth.actor.email,
        action: "create_persona",
        details: { persona_id: persona.id, name: persona.name, academy: persona.academy },
      });
    } catch {
      // Auditoría no bloqueante
    }
    return Response.json({ persona }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "No se pudo guardar la Persona IA." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
