"use client";

import { Eye, EyeOff, Lock, Mail, ShieldCheck, UserPlus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type DocumentType = "DNI" | "CE";
type CorporateRole = "Administrador" | "Supervisor" | "Asesor";

type FirstLoginProfile = {
  nombres: string;
  apellidos: string;
  tipoDocumento: DocumentType;
  numeroDocumento: string;
  correo: string;
  cargo: string;
  equipo: string;
  rol: CorporateRole;
};

const INITIAL_PROFILE: FirstLoginProfile = {
  nombres: "",
  apellidos: "",
  tipoDocumento: "DNI",
  numeroDocumento: "",
  correo: "",
  cargo: "",
  equipo: "",
  rol: "Asesor",
};

const INPUT_CLASS =
  "h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-body text-ink " +
  "transition-[border-color,box-shadow] duration-(--motion-fast) ease-out " +
  "focus:border-win-orange focus:outline-none focus:shadow-[var(--focus-ring)]";

const LABEL_CLASS = "text-label font-medium text-ink";

function mapSupabaseAuthError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos. Verifica tus credenciales corporativas.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Tu correo corporativo aún no ha sido confirmado.";
  }
  if (normalized.includes("too many requests") || normalized.includes("rate limit")) {
    return "Demasiados intentos de ingreso. Espera unos minutos e inténtalo nuevamente.";
  }
  if (normalized.includes("network") || normalized.includes("fetch")) {
    return "No se pudo conectar con el servicio de autenticación. Verifica tu conexión.";
  }
  return "No se pudo iniciar sesión. Inténtalo nuevamente o contacta al administrador.";
}

/**
 * Formulario de acceso corporativo ATENEA (Tarea 1) con vista previa
 * secundaria para captura de perfil en primer ingreso (Fase 2).
 */
export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "first-login">("login");

  // Estado de inicio de sesión
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Estado de vista previa: Primer ingreso
  const [profile, setProfile] = useState<FirstLoginProfile>(INITIAL_PROFILE);
  const [profileFeedback, setProfileFeedback] = useState<{
    tone: "info" | "note";
    message: string;
  } | null>(null);

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setAuthError("Ingresa tu correo corporativo y contraseña.");
      return;
    }

    if (!supabaseConfigured()) {
      setAuthError(
        "El servicio de autenticación aún no está configurado en este entorno. Contacta al administrador.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setAuthError(mapSupabaseAuthError(error.message));
        return;
      }

      setAuthSuccess("Acceso verificado. Redirigiendo a ATENEA...");
      router.push("/");
      router.refresh();
    } catch {
      setAuthError(
        "Ocurrió un problema inesperado al validar tus credenciales. Inténtalo nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleProfilePreviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileFeedback(null);

    const requiredValues = [
      profile.nombres.trim(),
      profile.apellidos.trim(),
      profile.numeroDocumento.trim(),
      profile.correo.trim(),
      profile.cargo.trim(),
      profile.equipo.trim(),
    ];

    if (requiredValues.some((value) => value.length === 0)) {
      setProfileFeedback({
        tone: "note",
        message: "Completa todos los campos obligatorios del perfil corporativo.",
      });
      return;
    }

    setProfileFeedback({
      tone: "info",
      message:
        `Vista previa validada para ${profile.nombres.trim()} ${profile.apellidos.trim()} (${profile.rol}). ` +
        "El guardado en base de datos se habilitará en la Fase 2.",
    });
  }

  function updateProfileField<K extends keyof FirstLoginProfile>(
    key: K,
    value: FirstLoginProfile[K],
  ) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="w-full max-w-[980px] overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-surface lg:grid lg:grid-cols-[380px_minmax(0,1fr)]">
      {/* Panel de marca WIN / ATENEA */}
      <aside className="relative flex flex-col justify-between gap-2xl bg-win-black p-2xl text-white sm:p-4xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-win-orange"
        />

        <div className="flex flex-col gap-xl">
          <div className="inline-flex w-fit items-center rounded-[var(--radius-panel)] bg-white px-md py-xs">
            <Image
              src="/brand/win-logo.png"
              alt="WIN"
              width={950}
              height={390}
              priority
              className="h-7 w-auto object-contain"
            />
          </div>

          <div className="flex flex-col gap-xs">
            <span className="inline-flex w-fit items-center gap-2xs rounded-pill border border-white/15 bg-white/8 px-md py-3xs text-micro font-medium uppercase tracking-eyebrow text-win-orange">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              Acceso corporativo
            </span>
            <h1 className="font-display text-hero tracking-display text-white">
              ATENEA
            </h1>
            <p className="text-body text-ink-on-dark-muted">
              Plataforma de Entrenamiento y Evaluación WIN
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-sm border-t border-white/12 pt-lg text-meta text-ink-on-dark-muted">
          <p>
            Simulador de roleplay con IA, seguimiento de supervisores y gestión de
            calidad para equipos comerciales y de atención.
          </p>
          <p className="text-micro text-white/55">Win Internet © 2026</p>
        </div>
      </aside>

      {/* Panel de formulario */}
      <div className="flex flex-col justify-between gap-xl p-2xl sm:p-4xl">
        <div className="flex flex-col gap-xl">
          {/* Selector entre ingreso estándar y vista previa de primer ingreso */}
          <div className="flex flex-wrap items-center justify-between gap-sm border-b border-line pb-lg">
            <div>
              <h2 className="font-display text-h2 text-ink">
                {mode === "login"
                  ? "Iniciar sesión"
                  : "Primer ingreso — Completar perfil corporativo"}
              </h2>
              <p className="mt-3xs text-meta text-ink-muted">
                {mode === "login"
                  ? "Usa tu correo corporativo asignado para ingresar."
                  : "Formulario preparatorio para completar tus datos corporativos en Fase 2."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setMode((prev) => (prev === "login" ? "first-login" : "login"));
                setAuthError(null);
                setAuthSuccess(null);
                setProfileFeedback(null);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2xs rounded-pill border px-md py-2xs text-meta font-medium transition-colors duration-(--motion-fast)",
                mode === "first-login"
                  ? "border-win-orange bg-tint-orange-bg text-win-orange-deep"
                  : "border-line-strong bg-white text-ink hover:border-win-orange hover:text-win-orange-deep",
              )}
            >
              <UserPlus aria-hidden="true" className="size-4" />
              {mode === "login"
                ? "Primer ingreso — Completar perfil corporativo"
                : "Volver al inicio de sesión"}
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-lg" noValidate>
              <div className="flex flex-col gap-2xs">
                <label htmlFor="login-email" className={LABEL_CLASS}>
                  Correo corporativo
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-faint"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="correo@formacionwin.pe"
                    required
                    className={cn(INPUT_CLASS, "pl-[38px]")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2xs">
                <label htmlFor="login-password" className={LABEL_CLASS}>
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-faint"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="********"
                    required
                    className={cn(INPUT_CLASS, "pr-[42px] pl-[38px]")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute top-1/2 right-xs flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-ink-muted hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {authError ? (
                <div
                  role="alert"
                  className="rounded-[var(--radius-panel)] border border-tint-failed-ink/25 bg-tint-failed-bg px-lg py-md text-meta text-tint-failed-ink"
                >
                  {authError}
                </div>
              ) : null}

              {authSuccess ? (
                <div
                  role="status"
                  className="rounded-[var(--radius-panel)] border border-tint-ready-ink/25 bg-tint-ready-bg px-lg py-md text-meta text-tint-ready-ink"
                >
                  {authSuccess}
                </div>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="mt-xs h-(--control-md) w-full text-cta"
              >
                {isSubmitting ? "Ingresando..." : "Ingresar"}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleProfilePreviewSubmit}
              className="flex flex-col gap-md"
              noValidate
            >
              <Notice tone="insight" title="Vista previa · Fase 2">
                Estos campos capturan la ficha corporativa del usuario para su primer
                ingreso. Aún no se persisten en la base de datos.
              </Notice>

              <div className="grid gap-md sm:grid-cols-2">
                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-nombres" className={LABEL_CLASS}>
                    Nombres
                  </label>
                  <input
                    id="profile-nombres"
                    type="text"
                    value={profile.nombres}
                    onChange={(event) =>
                      updateProfileField("nombres", event.target.value)
                    }
                    placeholder="Ej. María Fernanda"
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-apellidos" className={LABEL_CLASS}>
                    Apellidos
                  </label>
                  <input
                    id="profile-apellidos"
                    type="text"
                    value={profile.apellidos}
                    onChange={(event) =>
                      updateProfileField("apellidos", event.target.value)
                    }
                    placeholder="Ej. Quispe Torres"
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-tipo-doc" className={LABEL_CLASS}>
                    Tipo de documento
                  </label>
                  <select
                    id="profile-tipo-doc"
                    value={profile.tipoDocumento}
                    onChange={(event) =>
                      updateProfileField(
                        "tipoDocumento",
                        event.target.value as DocumentType,
                      )
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="DNI">DNI</option>
                    <option value="CE">CE</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-dni-ce" className={LABEL_CLASS}>
                    DNI o CE
                  </label>
                  <input
                    id="profile-dni-ce"
                    type="text"
                    value={profile.numeroDocumento}
                    onChange={(event) =>
                      updateProfileField("numeroDocumento", event.target.value)
                    }
                    placeholder={
                      profile.tipoDocumento === "DNI" ? "12345678" : "001234567"
                    }
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2xs sm:col-span-2">
                  <label htmlFor="profile-correo" className={LABEL_CLASS}>
                    Correo corporativo
                  </label>
                  <input
                    id="profile-correo"
                    type="email"
                    value={profile.correo}
                    onChange={(event) =>
                      updateProfileField("correo", event.target.value)
                    }
                    placeholder="correo@formacionwin.pe"
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-cargo" className={LABEL_CLASS}>
                    Cargo
                  </label>
                  <input
                    id="profile-cargo"
                    type="text"
                    value={profile.cargo}
                    onChange={(event) =>
                      updateProfileField("cargo", event.target.value)
                    }
                    placeholder="Ej. Asesor Comercial"
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-equipo" className={LABEL_CLASS}>
                    Equipo
                  </label>
                  <input
                    id="profile-equipo"
                    type="text"
                    value={profile.equipo}
                    onChange={(event) =>
                      updateProfileField("equipo", event.target.value)
                    }
                    placeholder="Ej. Ventas Fiber Lima"
                    required
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2xs sm:col-span-2">
                  <label htmlFor="profile-rol" className={LABEL_CLASS}>
                    Rol
                  </label>
                  <select
                    id="profile-rol"
                    value={profile.rol}
                    onChange={(event) =>
                      updateProfileField("rol", event.target.value as CorporateRole)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Administrador">Administrador</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Asesor">Asesor</option>
                  </select>
                </div>
              </div>

              {profileFeedback ? (
                <Notice tone={profileFeedback.tone}>{profileFeedback.message}</Notice>
              ) : null}

              <Button
                type="submit"
                variant="dark"
                className="mt-xs h-(--control-md) w-full text-cta"
              >
                Validar ficha corporativa (vista previa)
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
