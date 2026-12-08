function readTrimmed(value: string | undefined): string {
  return value?.trim() ?? "";
}

/**
 * Returns true when public Supabase environment variables are configured.
 */
export function supabaseConfigured(): boolean {
  return (
    readTrimmed(process.env.NEXT_PUBLIC_SUPABASE_URL).length > 0 &&
    readTrimmed(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).length > 0
  );
}

/**
 * Returns true when both public Supabase vars and the server-only service role key are configured.
 */
export function supabaseAdminConfigured(): boolean {
  return (
    supabaseConfigured() &&
    readTrimmed(process.env.SUPABASE_SERVICE_ROLE_KEY).length > 0
  );
}

export function getSupabaseUrl(): string {
  const url = readTrimmed(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!url) {
    throw new Error("Missing environment variable: NEXT_PUBLIC_SUPABASE_URL");
  }
  return url;
}

export function getSupabaseAnonKey(): string {
  const anonKey = readTrimmed(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!anonKey) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  }
  return anonKey;
}

export function getSupabaseServiceRoleKey(): string {
  const serviceRoleKey = readTrimmed(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!serviceRoleKey) {
    throw new Error(
      "Missing environment variable: SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return serviceRoleKey;
}
