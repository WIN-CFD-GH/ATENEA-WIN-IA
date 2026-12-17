import type { NextRequest } from "next/server";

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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const auth = await requireStrictAdmin(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const repo = getPersonaRepository();
  const payload = body as Record<string, unknown>;
  const action = typeof payload.action === "string" ? payload.action : "update";

  try {
    if (action === "toggle-status") {
      const persona = await repo.toggleStatus(id);
      if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
      try {
        await auth.db.from("admin_audit_logs").insert({
          actor_auth_user_id: auth.actor.authUserId,
          actor_email: auth.actor.email,
          action: "toggle_persona_status",
          details: { persona_id: persona.id, status: persona.status },
        });
      } catch {
        // Auditoría no bloqueante
      }
      return Response.json({ persona }, { headers: { "Cache-Control": "no-store" } });
    }

    if (action === "duplicate") {
      const persona = await repo.duplicate(id);
      if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
      try {
        await auth.db.from("admin_audit_logs").insert({
          actor_auth_user_id: auth.actor.authUserId,
          actor_email: auth.actor.email,
          action: "duplicate_persona",
          details: { source_id: id, persona_id: persona.id, name: persona.name },
        });
      } catch {
        // Auditoría no bloqueante
      }
      return Response.json({ persona }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }

    if (action === "version") {
      const persona = await repo.version(id);
      if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
      try {
        await auth.db.from("admin_audit_logs").insert({
          actor_auth_user_id: auth.actor.authUserId,
          actor_email: auth.actor.email,
          action: "version_persona",
          details: { source_id: id, persona_id: persona.id, version: persona.version },
        });
      } catch {
        // Auditoría no bloqueante
      }
      return Response.json({ persona }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }

    const parsed = validateAiPersonaInput(payload.data ?? payload);
    if (!parsed.ok) {
      return Response.json({ error: parsed.message }, { status: 400 });
    }

    const persona = await repo.update(id, parsed.data);
    if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
    try {
      await auth.db.from("admin_audit_logs").insert({
        actor_auth_user_id: auth.actor.authUserId,
        actor_email: auth.actor.email,
        action: "update_persona",
        details: { persona_id: persona.id, name: persona.name, academy: persona.academy },
      });
    } catch {
      // Auditoría no bloqueante
    }
    return Response.json({ persona }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Error al actualizar la Persona IA." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
