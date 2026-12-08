"use client";

import { ChevronDown, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useRole } from "@/components/auth/role-context";
import { formatRoleWithAcademy } from "@/lib/auth/academies";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "UD";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

/**
 * Menú permanente de identidad en la barra superior (RFC-0046).
 * Muestra nombre completo, correo corporativo y rol + academia,
 * con accesos a Mi Perfil y Cerrar Sesión.
 */
export function UserMenu() {
  const router = useRouter();
  const { isAuthenticated, fullName, userEmail, roleDef, academiaPrincipal } = useRole();
  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayName =
    fullName?.trim() ||
    (isAuthenticated ? userEmail?.split("@")[0] || "Usuario ATENEA" : "Usuario Demo");
  const displayEmail = userEmail?.trim() || "modo-demo@formacionwin.pe";
  const roleAcademyLabel = formatRoleWithAcademy(roleDef.label, academiaPrincipal);
  const initials = getInitials(displayName);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      if (supabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
      }
      setOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Menú de usuario: ${displayName}`}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex items-center gap-sm rounded-xl border border-line bg-surface px-md py-2xs text-left shadow-sm transition-colors cursor-pointer",
          "hover:border-win-orange/50 hover:bg-tint-neutral-bg/50",
          open && "border-win-orange/60 ring-2 ring-win-orange/15",
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-win-orange/15 text-meta font-semibold text-win-orange"
        >
          {initials}
        </span>

        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-meta font-semibold text-ink max-w-[180px]">
            {displayName}
          </span>
          <span className="truncate text-xs text-ink-muted max-w-[180px]">
            {displayEmail}
          </span>
        </span>

        <span className="hidden sm:inline-flex items-center rounded-pill border border-line bg-tint-neutral-bg px-sm py-3xs text-xs font-medium text-ink">
          {roleAcademyLabel}
        </span>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-ink-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Opciones de usuario"
          className="absolute right-0 z-50 mt-2xs w-64 rounded-xl border border-line bg-surface p-xs shadow-lg"
        >
          <div className="border-b border-line px-sm py-xs">
            <p className="truncate text-meta font-semibold text-ink">{displayName}</p>
            <p className="truncate text-xs text-ink-muted">{displayEmail}</p>
            <p className="mt-3xs inline-flex items-center rounded-pill border border-line bg-tint-neutral-bg px-sm py-3xs text-xs font-medium text-ink">
              {roleAcademyLabel}
            </p>
          </div>

          <div className="mt-2xs flex flex-col gap-3xs">
            <Link
              href="/perfil"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-xs rounded-lg px-sm py-xs text-meta font-medium text-ink transition-colors hover:bg-tint-neutral-bg"
            >
              <User aria-hidden="true" className="size-4 text-ink-muted" />
              <span>Mi Perfil</span>
            </Link>

            <button
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              onClick={handleSignOut}
              className="flex w-full items-center gap-xs rounded-lg px-sm py-xs text-left text-meta font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 cursor-pointer"
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span>{isSigningOut ? "Cerrando sesión..." : "Cerrar Sesión"}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
