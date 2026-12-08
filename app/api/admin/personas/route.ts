import { requireAdmin } from "@/lib/auth/server-auth";
import { validateAiPersonaInput } from "@/lib/domain/ai-personas";
import { getPersonaRepository } from "@/lib/repositories/persona-repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return guard.response;

  const personas = await getPersonaRepository().list();
  return Response.json({ personas }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return guard.response;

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

  const persona = await getPersonaRepository().create(parsed.data);
  return Response.json({ persona }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
