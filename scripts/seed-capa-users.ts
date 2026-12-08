/**
 * Idempotent script to provision the 40 initial corporate users
 * (capa01@formacionwin.pe .. capa40@formacionwin.pe) in Supabase Auth
 * and ensure their corresponding rows in `public.users`.
 *
 * Usage:
 *   node scripts/seed-capa-users.ts
 */
import { createClient } from "@supabase/supabase-js";

const TOTAL_USERS = 40;
const DEFAULT_TEMP_PASSWORD =
  process.env.CAPA_TEMP_PASSWORD?.trim() || "WinAtenea2026!";

function loadEnv(): { url: string; serviceRoleKey: string } {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Fallback to process.env
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY deben estar configurados en .env.local",
    );
  }
  return { url, serviceRoleKey };
}

async function main(): Promise<void> {
  const { url, serviceRoleKey } = loadEnv();
  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Load existing auth users (paginated)
  const existingByEmail = new Map<string, string>();
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw new Error(`listUsers failed: ${error.message}`);
    for (const u of data.users) {
      if (u.email) existingByEmail.set(u.email.toLowerCase(), u.id);
    }
    if (data.users.length < 200) break;
    page += 1;
  }

  let created = 0;
  let existing = 0;
  let syncedRows = 0;

  for (let i = 1; i <= TOTAL_USERS; i += 1) {
    const num = String(i).padStart(2, "0");
    const email = `capa${num}@formacionwin.pe`;
    let authUserId = existingByEmail.get(email);

    if (!authUserId) {
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: DEFAULT_TEMP_PASSWORD,
        email_confirm: true,
        app_metadata: { role: "Asesor" },
        user_metadata: {
          full_name: `Capacitación ${num}`,
          role: "asesor",
        },
      });
      if (error || !data.user) {
        throw new Error(`createUser(${email}) failed: ${error?.message ?? "unknown"}`);
      }
      authUserId = data.user.id;
      created += 1;
    } else {
      existing += 1;
    }

    const { error: upsertErr } = await supabase.from("users").upsert(
      {
        auth_user_id: authUserId,
        correo: email,
        rol: "Asesor",
        estado: "Activo",
      },
      { onConflict: "auth_user_id", ignoreDuplicates: true },
    );

    if (upsertErr) {
      throw new Error(`public.users upsert(${email}) failed: ${upsertErr.message}`);
    }
    syncedRows += 1;
  }

  console.log("Seed capa01..capa40 complete:");
  console.log(`  Auth created: ${created}`);
  console.log(`  Auth already existed: ${existing}`);
  console.log(`  public.users synced: ${syncedRows}/${TOTAL_USERS}`);
}

await main();
