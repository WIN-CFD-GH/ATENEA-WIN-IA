import {
  DEFAULT_ACADEMY,
  isValidAcademy,
  normalizeAcademiesList,
  normalizeAcademy,
  type AcademyId,
} from "@/lib/auth/academies";
import {
  supabaseAdminConfigured,
  supabaseConfigured,
} from "@/lib/supabase/env";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

type TipoDocumento = "DNI" | "PTP" | "CE";

interface UpdateMePayload {
  nombres: string;
  apellidos: string;
  tipo_documento: TipoDocumento;
  numero_documento: string;
  cargo: string;
  equipo: string;
  academia_principal?: AcademyId;
}

function withNormalizedAcademies<T extends Record<string, unknown>>(row: T) {
  const academiaPrincipal = normalizeAcademy(row.academia_principal);
  const academiasHabilitadas = normalizeAcademiesList(
    row.academias_habilitadas,
    academiaPrincipal,
  );
  return {
    ...row,
    academia_principal: academiaPrincipal,
    academias_habilitadas: academiasHabilitadas,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function readTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function validateUpdatePayload(
  raw: unknown,
): { ok: true; data: UpdateMePayload } | { ok: false; error: string } {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, error: "Solicitud inválida." };
  }

  const record = raw as Record<string, unknown>;
  const nombres = readTrimmedString(record.nombres);
  const apellidos = readTrimmedString(record.apellidos);
  const tipoDocumento = readTrimmedString(record.tipo_documento);
  const numeroDocumento = readTrimmedString(record.numero_documento);
  const cargo = readTrimmedString(record.cargo);
  const equipo = readTrimmedString(record.equipo);

  if (!nombres) {
    return { ok: false, error: "El campo Nombres es obligatorio." };
  }
  if (!apellidos) {
    return { ok: false, error: "El campo Apellidos es obligatorio." };
  }
  if (tipoDocumento !== "DNI" && tipoDocumento !== "PTP" && tipoDocumento !== "CE") {
    return {
      ok: false,
      error: "El tipo de documento debe ser DNI, PTP o CE.",
    };
  }
  if (!numeroDocumento) {
    return {
      ok: false,
      error: "El número de documento es obligatorio.",
    };
  }
  if (!cargo) {
    return { ok: false, error: "El campo Cargo es obligatorio." };
  }
  if (!equipo) {
    return { ok: false, error: "El campo Equipo es obligatorio." };
  }

  let academiaPrincipal: AcademyId | undefined;
  if (record.academia_principal !== undefined && record.academia_principal !== null) {
    const rawAcademy = readTrimmedString(record.academia_principal).toLowerCase();
    if (!isValidAcademy(rawAcademy)) {
      return { ok: false, error: "La academia principal no es válida." };
    }
    academiaPrincipal = rawAcademy;
  }

  return {
    ok: true,
    data: {
      nombres,
      apellidos,
      tipo_documento: tipoDocumento,
      numero_documento: numeroDocumento,
      cargo,
      equipo,
      ...(academiaPrincipal ? { academia_principal: academiaPrincipal } : {}),
    },
  };
}

export async function GET(): Promise<Response> {
  if (!supabaseConfigured()) {
    return jsonResponse({ error: "Supabase no está configurado." }, 503);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ error: "No autenticado." }, 401);
  }

  const { data: existingUser, error: selectError } = await supabase
    .from("users")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (selectError) {
    return jsonResponse({ error: selectError.message }, 500);
  }

  if (existingUser) {
    return jsonResponse({ user: withNormalizedAcademies(existingUser) }, 200);
  }

  if (!supabaseAdminConfigured()) {
    return jsonResponse(
      { error: "Perfil corporativo no encontrado." },
      404,
    );
  }

  const admin = createSupabaseAdminClient();
  const fallbackEmail = user.email ?? `${user.id}@formacionwin.pe`;

  const { data: insertedUser, error: insertError } = await admin
    .from("users")
    .insert({
      auth_user_id: user.id,
      correo: fallbackEmail,
      rol: "Asesor",
      estado: "Activo",
      primer_ingreso_completado: false,
      academia_principal: DEFAULT_ACADEMY,
      academias_habilitadas: [DEFAULT_ACADEMY],
    })
    .select("*")
    .single();

  if (insertError) {
    // Handle concurrent insert race condition by re-reading the row.
    if (insertError.code === "23505") {
      const { data: retryUser, error: retryError } = await admin
        .from("users")
        .select("*")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (!retryError && retryUser) {
        return jsonResponse({ user: withNormalizedAcademies(retryUser) }, 200);
      }
    }
    return jsonResponse({ error: insertError.message }, 500);
  }

  return jsonResponse({ user: withNormalizedAcademies(insertedUser) }, 200);
}

export async function PUT(request: Request): Promise<Response> {
  if (!supabaseConfigured()) {
    return jsonResponse({ error: "Supabase no está configurado." }, 503);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ error: "No autenticado." }, 401);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ error: "El cuerpo debe ser JSON válido." }, 400);
  }

  const validation = validateUpdatePayload(rawBody);
  if (!validation.ok) {
    return jsonResponse({ error: validation.error }, 400);
  }

  const payload = validation.data;

  // Check document uniqueness across all users when admin client is available
  // (RLS restricts standard authenticated SELECT to the user's own row).
  if (supabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data: conflictRow, error: conflictError } = await admin
      .from("users")
      .select("auth_user_id")
      .eq("numero_documento", payload.numero_documento)
      .neq("auth_user_id", user.id)
      .limit(1)
      .maybeSingle();

    if (conflictError) {
      return jsonResponse({ error: conflictError.message }, 500);
    }

    if (conflictRow) {
      return jsonResponse(
        {
          error:
            "El número de documento ya está registrado por otro usuario.",
        },
        409,
      );
    }
  }

  const { data: currentUser, error: currentUserError } = await supabase
    .from("users")
    .select("primer_ingreso_completado, academia_principal, academias_habilitadas")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (currentUserError) {
    return jsonResponse({ error: currentUserError.message }, 500);
  }

  if (!currentUser) {
    return jsonResponse(
      { error: "Perfil corporativo no encontrado." },
      404,
    );
  }

  const currentAcademy = normalizeAcademy(currentUser.academia_principal);
  const currentEnabled = normalizeAcademiesList(
    currentUser.academias_habilitadas,
    currentAcademy,
  );

  let nextAcademyUpdate:
    | { academia_principal: AcademyId; academias_habilitadas?: AcademyId[] }
    | undefined;

  if (payload.academia_principal) {
    const isEnabled = currentEnabled.includes(payload.academia_principal);
    const isFirstLogin = currentUser.primer_ingreso_completado === false;

    if (!isEnabled && !isFirstLogin) {
      return jsonResponse(
        {
          error:
            "No tienes habilitada esa academia para seleccionarla como principal.",
        },
        403,
      );
    }

    nextAcademyUpdate = {
      academia_principal: payload.academia_principal,
      ...(isFirstLogin && !isEnabled
        ? {
            academias_habilitadas: Array.from(
              new Set([...currentEnabled, payload.academia_principal]),
            ),
          }
        : {}),
    };
  }

  // Explicitly whitelist editable fields; never allow updating rol or estado.
  const { data: updatedUser, error: updateError } = await supabase
    .from("users")
    .update({
      primer_ingreso_completado: true,
      nombres: payload.nombres,
      apellidos: payload.apellidos,
      tipo_documento: payload.tipo_documento,
      numero_documento: payload.numero_documento,
      cargo: payload.cargo,
      equipo: payload.equipo,
      ...(nextAcademyUpdate ?? {}),
    })
    .eq("auth_user_id", user.id)
    .select("*")
    .maybeSingle();

  if (updateError) {
    if (updateError.code === "23505") {
      return jsonResponse(
        {
          error:
            "El número de documento ya está registrado por otro usuario.",
        },
        409,
      );
    }
    return jsonResponse({ error: updateError.message }, 500);
  }

  if (!updatedUser) {
    return jsonResponse(
      { error: "Perfil corporativo no encontrado." },
      404,
    );
  }

  // Best-effort sync of public.profiles if a row exists for this user.
  const fullName = `${payload.nombres} ${payload.apellidos}`.trim();
  await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      team: payload.equipo,
    })
    .eq("id", user.id);

  return jsonResponse({ user: withNormalizedAcademies(updatedUser) }, 200);
}
