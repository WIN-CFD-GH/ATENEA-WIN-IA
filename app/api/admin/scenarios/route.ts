import { requireAdmin } from "@/lib/auth/server-auth";
import { validateScenarioInput } from "@/lib/domain/admin-scenarios";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const guard = await requireAdmin(request);
  if (!guard.ok) return guard.response;

  const scenarios = await getScenarioRepository().list();
  return Response.json({ scenarios }, { headers: { "Cache-Control": "no-store" } });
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

  const parsed = validateScenarioInput(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message }, { status: 400 });
  }

  const scenario = await getScenarioRepository().create(parsed.data);
  return Response.json({ scenario }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
