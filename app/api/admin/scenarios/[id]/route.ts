import type { NextRequest } from "next/server";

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

  const repo = getScenarioRepository();
  const payload = body as Record<string, unknown>;
  const action = typeof payload.action === "string" ? payload.action : "update";

  try {
    if (action === "toggle-status") {
      const scenario = await repo.toggleStatus(id);
      if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
      try {
        await auth.db.from("admin_audit_logs").insert({
          actor_auth_user_id: auth.actor.authUserId,
          actor_email: auth.actor.email,
          action: "toggle_scenario_status",
          details: { scenario_id: scenario.id, status: scenario.status },
        });
      } catch {
        // Auditoría no bloqueante
      }
      return Response.json({ scenario }, { headers: { "Cache-Control": "no-store" } });
    }

    if (action === "duplicate") {
      const scenario = await repo.duplicate(id);
      if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
      try {
        await auth.db.from("admin_audit_logs").insert({
          actor_auth_user_id: auth.actor.authUserId,
          actor_email: auth.actor.email,
          action: "duplicate_scenario",
          details: { source_id: id, scenario_id: scenario.id, name: scenario.name },
        });
      } catch {
        // Auditoría no bloqueante
      }
      return Response.json({ scenario }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }

    if (action === "version") {
      const scenario = await repo.version(id);
      if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
      try {
        await auth.db.from("admin_audit_logs").insert({
          actor_auth_user_id: auth.actor.authUserId,
          actor_email: auth.actor.email,
          action: "version_scenario",
          details: { source_id: id, scenario_id: scenario.id, version: scenario.version },
        });
      } catch {
        // Auditoría no bloqueante
      }
      return Response.json({ scenario }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }

    const parsed = validateScenarioInput(payload.data ?? payload);
    if (!parsed.ok) {
      return Response.json({ error: parsed.message }, { status: 400 });
    }

    const scenario = await repo.update(id, parsed.data);
    if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
    try {
      await auth.db.from("admin_audit_logs").insert({
        actor_auth_user_id: auth.actor.authUserId,
        actor_email: auth.actor.email,
        action: "update_scenario",
        details: { scenario_id: scenario.id, name: scenario.name, academy: scenario.academy },
      });
    } catch {
      // Auditoría no bloqueante
    }
    return Response.json({ scenario }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Error al actualizar el escenario." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
