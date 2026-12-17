import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  canAccessAcademy,
  getAcademyRoute,
  normalizeAcademiesList,
  normalizeAcademy,
  type AcademyId,
} from "@/lib/auth/academies";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  supabaseAdminConfigured,
  supabaseConfigured,
} from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function buildNoStoreRedirect(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  search = "",
): NextResponse {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname;
  redirectUrl.search = search;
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

  const { pathname } = request.nextUrl;
  const isLoginPath = pathname === "/login" || pathname.startsWith("/login/");

  if (!user && !isLoginPath) {
    return buildNoStoreRedirect(request, response, "/login");
  }

  if (user && !isLoginPath) {
    if (user.user_metadata?.must_change_password === true) {
      return buildNoStoreRedirect(request, response, "/login", "?mode=reset");
    }

    const profileClient = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : supabase;
    const { data: corporateUser, error } = await profileClient
      .from("users")
      .select("primer_ingreso_completado, rol, estado, academia_principal, academias_habilitadas")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!error && (!corporateUser || corporateUser.primer_ingreso_completado === false)) {
      return buildNoStoreRedirect(request, response, "/login", "?completar=1");
    }

    if (!error && corporateUser && corporateUser.estado && corporateUser.estado !== "Activo") {
      return buildNoStoreRedirect(request, response, "/login", "?inactivo=1");
    }

    if (!error && corporateUser && corporateUser.rol === "Asesor" && pathname.startsWith("/entrenador")) {
      const pathname = request.nextUrl.pathname;
      const isAtcRoute =
        pathname === "/entrenador-atc" || pathname.startsWith("/entrenador-atc/");
      const isComercialRoute =
        pathname === "/entrenador" || pathname.startsWith("/entrenador/");
      const requestedAcademy: AcademyId | null = isAtcRoute
        ? "atc"
        : isComercialRoute
          ? "comercial"
          : null;

      if (requestedAcademy) {
        const principal = normalizeAcademy(corporateUser.academia_principal);
        const enabled = normalizeAcademiesList(
          corporateUser.academias_habilitadas,
          principal,
        );

        if (!canAccessAcademy(enabled, requestedAcademy, "asesor")) {
          const fallbackPath = canAccessAcademy(enabled, principal, "asesor")
            ? getAcademyRoute(principal)
            : "/";
          return buildNoStoreRedirect(
            request,
            response,
            fallbackPath === pathname ? "/" : fallbackPath,
          );
        }
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
