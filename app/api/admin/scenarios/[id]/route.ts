import type { NextRequest } from "next/server";

import { requireAdmin } from "@/lib/auth/server-auth";
import { validateScenarioInput } from "@/lib/domain/admin-scenarios";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return guard.response;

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

  if (action === "toggle-status") {
    const scenario = await repo.toggleStatus(id);
    if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
    return Response.json({ scenario }, { headers: { "Cache-Control": "no-store" } });
  }

  if (action === "duplicate") {
    const scenario = await repo.duplicate(id);
    if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
    return Response.json({ scenario }, { status: 201, headers: { "Cache-Control": "no-store" } });
  }

  if (action === "version") {
    const scenario = await repo.version(id);
    if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
    return Response.json({ scenario }, { status: 201, headers: { "Cache-Control": "no-store" } });
  }

  const parsed = validateScenarioInput(payload.data ?? payload);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message }, { status: 400 });
  }

  const scenario = await repo.update(id, parsed.data);
  if (scenario === null) return Response.json({ error: "Escenario no encontrado." }, { status: 404 });
  return Response.json({ scenario }, { headers: { "Cache-Control": "no-store" } });
}
