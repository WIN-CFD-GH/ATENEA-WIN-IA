import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  supabaseAdminConfigured,
  supabaseConfigured,
} from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

/**
 * Next.js 16 request proxy that refreshes the Supabase Auth session when configured.
 * Acts as a clean no-op pass-through when Supabase env vars are not set.
 */
export async function proxy(request: NextRequest) {
  if (!supabaseConfigured()) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([key, value]) => {
          response.headers.set(key, value);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && request.nextUrl.pathname.startsWith("/entrenador")) {
    const profileClient = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : supabase;
    const { data: corporateUser, error } = await profileClient
      .from("users")
      .select("primer_ingreso_completado")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!error && (!corporateUser || corporateUser.primer_ingreso_completado === false)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.search = "?completar=1";
      const redirectResponse = NextResponse.redirect(redirectUrl);
      redirectResponse.headers.set(
        "Cache-Control",
        "no-store, no-cache, must-revalidate",
      );
      response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
      });
      return redirectResponse;
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
