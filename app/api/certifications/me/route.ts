import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import type { CertificationRecordView, CertificationRuleRow } from "@/lib/certifications/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  if (!supabaseConfigured()) {
    return Response.json(
      { error: "Supabase no configurado.", certifications: [], rules: [], enabledAcademies: [] },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const serverClient = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await serverClient.auth.getUser();

  if (authError || !user) {
    return Response.json(
      { error: "No autenticado." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const db = supabaseAdminConfigured() ? createSupabaseAdminClient() : serverClient;

  const [{ data: userRow }, { data: identityRow }] = await Promise.all([
    db
      .from("users")
      .select("auth_user_id, correo, nombres, apellidos, rol, equipo, academia_principal, academias_habilitadas")
      .eq("auth_user_id", user.id)
      .maybeSingle(),
    db
      .from("advisor_identities")
      .select("id, nombres, apellidos, tipo_documento, numero_documento, equipo, academia_principal, started_at")
      .eq("auth_user_id", user.id)
      .eq("status", "active")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const rawAcademies: string[] = [];
  if (typeof userRow?.academia_principal === "string") {
    rawAcademies.push(userRow.academia_principal);
  }
  if (Array.isArray(userRow?.academias_habilitadas)) {
    for (const item of userRow.academias_habilitadas) {
      if (typeof item === "string") rawAcademies.push(item);
    }
  }

  const enabledSet = new Set<AcademySlug>();
  for (const raw of rawAcademies) {
    const slug = normalizeAcademySlug(raw);
    if (slug) enabledSet.add(slug);
  }
  if (enabledSet.size === 0) {
    enabledSet.add("comercial");
  }
  const enabledAcademies = Array.from(enabledSet);

  const { searchParams } = new URL(request.url);
  const requestedAcademy = normalizeAcademySlug(searchParams.get("academy"));
  const targetAcademies =
    requestedAcademy && (userRow?.rol === "administrador" || enabledSet.has(requestedAcademy))
      ? [requestedAcademy]
      : enabledAcademies;

  const [{ data: certsData, error: certsError }, { data: rulesData, error: rulesError }] = await Promise.all([
    db
      .from("certifications")
      .select("*")
      .or(`auth_user_id.eq.${user.id},user_id.eq.${user.id}`)
      .in("academy", targetAcademies)
      .order("created_at", { ascending: false }),
    db
      .from("certification_rules")
      .select("*")
      .in("academy", targetAcademies)
      .order("academy", { ascending: true }),
  ]);

  if (certsError || rulesError) {
    return Response.json(
      { error: certsError?.message ?? rulesError?.message ?? "Error consultando certificaciones." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    {
      certifications: (certsData ?? []) as CertificationRecordView[],
      rules: (rulesData ?? []) as CertificationRuleRow[],
      enabledAcademies,
      identity: identityRow ?? null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
