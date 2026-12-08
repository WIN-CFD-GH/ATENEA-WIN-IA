import type { NextRequest } from "next/server";

import { requireAdmin } from "@/lib/auth/server-auth";
import { validateAiPersonaInput } from "@/lib/domain/ai-personas";
import { getPersonaRepository } from "@/lib/repositories/persona-repository";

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

  const repo = getPersonaRepository();
  const payload = body as Record<string, unknown>;
  const action = typeof payload.action === "string" ? payload.action : "update";

  if (action === "toggle-status") {
    const persona = await repo.toggleStatus(id);
    if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
    return Response.json({ persona }, { headers: { "Cache-Control": "no-store" } });
  }

  if (action === "duplicate") {
    const persona = await repo.duplicate(id);
    if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
    return Response.json({ persona }, { status: 201, headers: { "Cache-Control": "no-store" } });
  }

  if (action === "version") {
    const persona = await repo.version(id);
    if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
    return Response.json({ persona }, { status: 201, headers: { "Cache-Control": "no-store" } });
  }

  const parsed = validateAiPersonaInput(payload.data ?? payload);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message }, { status: 400 });
  }

  const persona = await repo.update(id, parsed.data);
  if (persona === null) return Response.json({ error: "Persona IA no encontrada." }, { status: 404 });
  return Response.json({ persona }, { headers: { "Cache-Control": "no-store" } });
}
