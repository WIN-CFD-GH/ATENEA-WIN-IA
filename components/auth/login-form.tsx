"use client";

import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { normalizeAcademy, type AcademyId } from "@/lib/auth/academies";
import {
  clearStoredCooldownUntilMs,
  extractVerifiableCooldownSeconds,
  formatCountdownMmSs,
  readStoredCooldownUntilMs,
  saveStoredCooldownUntilMs,
} from "@/lib/auth/recovery-cooldown";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type DocumentType = "DNI" | "PTP" | "CE";
type CorporateRole = "Administrador" | "Supervisor" | "Asesor";

type FirstLoginProfile = {
  nombres: string;
  apellidos: string;
  tipoDocumento: DocumentType;
  numeroDocumento: string;
  correo: string;
  cargo: string;
  equipo: string;
  academiaPrincipal: AcademyId;
  rol: CorporateRole;
};

const FIRST_LOGIN_ACADEMIES: readonly { id: AcademyId; label: string }[] = [
  { id: "comercial", label: "Comercial" },
  { id: "atc", label: "Atención al Cliente (ATC)" },
  { id: "fidelizaciones", label: "Fidelizaciones" },
  { id: "reclamos", label: "Reclamos" },
  { id: "atencion-tecnologica", label: "Atención Tecnológica (AT)" },
];

const INITIAL_PROFILE: FirstLoginProfile = {
  nombres: "",
  apellidos: "",
  tipoDocumento: "DNI",
  numeroDocumento: "",
  correo: "",
  cargo: "",
  equipo: "",
  academiaPrincipal: "comercial",
  rol: "Asesor",
};

const INPUT_CLASS =
  "h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-body text-ink " +
  "transition-[border-color,box-shadow] duration-(--motion-fast) ease-out " +
  "focus:border-win-orange focus:outline-none focus:shadow-[var(--focus-ring)]";

const READONLY_INPUT_CLASS =
  "h-(--control-md) w-full rounded-[var(--radius-field)] border border-line bg-ground px-md text-body text-ink-muted cursor-not-allowed";

const LABEL_CLASS = "text-label font-medium text-ink";

type ApiUserRecord = {
  nombres?: string | null;
  apellidos?: string | null;
  tipo_documento?: string | null;
  numero_documento?: string | null;
  correo?: string | null;
  cargo?: string | null;
  equipo?: string | null;
  rol?: string | null;
  estado?: string | null;
  academia_principal?: string | null;
  primer_ingreso_completado?: boolean | null;
};

function toFirstLoginProfile(user: ApiUserRecord): FirstLoginProfile {
  const rol: CorporateRole =
    user.rol === "Administrador" || user.rol === "Supervisor" || user.rol === "Asesor"
      ? user.rol
      : "Asesor";
  const tipoDocumento: DocumentType =
    user.tipo_documento === "CE"
      ? "CE"
      : user.tipo_documento === "PTP"
        ? "PTP"
        : "DNI";
  const academiaPrincipal = normalizeAcademy(user.academia_principal);

  return {
    nombres: user.nombres ?? "",
    apellidos: user.apellidos ?? "",
    tipoDocumento,
    numeroDocumento: user.numero_documento ?? "",
    correo: user.correo ?? "",
    cargo: user.cargo ?? "",
    equipo: user.equipo ?? "",
    academiaPrincipal,
    rol,
  };
}

function getResetRedirectUrl(): string {
  if (typeof window === "undefined") {
    return "https://atenea-rp-ia.vercel.app/login?mode=reset";
  }
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return `${window.location.origin}/login?mode=reset`;
  }
  return "https://atenea-rp-ia.vercel.app/login?mode=reset";
}

const recoveryCodePromises = new Map<string, Promise<boolean>>();

async function resolveRecoveryCodeOnce(
  supabase: ReturnType<typeof createSupabaseBrowserClient>,
  code: string,
): Promise<boolean> {
  const existingPromise = recoveryCodePromises.get(code);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = (async () => {
    // 1. Si createBrowserClient (detectSessionInUrl) ya intercambió el código, conservar esa sesión.
    const {
      data: { user: preUser },
    } = await supabase.auth.getUser();
    if (preUser) return true;

    // 2. Intentar intercambio único del código PKCE.
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (!exchangeError) return true;

    // 3. Ante carrera con auto-detección, verificar respuesta real de sesión antes de declarar inválido.
    const {
      data: { user: postUser },
    } = await supabase.auth.getUser();
    return Boolean(postUser);
  })();

  recoveryCodePromises.set(code, promise);
  return promise;
}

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
  const [mode, setMode] = useState<"login" | "first-login" | "forgot" | "reset">("login");

  // Estado de inicio de sesión
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [cooldownUntilMs, setCooldownUntilMs] = useState<number | null>(null);
  const [cooldownRemainingSec, setCooldownRemainingSec] = useState<number>(0);

  // Estado de primer ingreso
  const [profile, setProfile] = useState<FirstLoginProfile>(INITIAL_PROFILE);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    tone: "info" | "note";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!supabaseConfigured()) return;

    let active = true;
    const params = new URLSearchParams(window.location.search);
    const completar = params.get("completar") === "1";
    const resetMode = params.get("mode") === "reset";
    const inactivo = params.get("inactivo") === "1";

    const supabase = createSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        setAuthError(null);
        setAuthSuccess("Ingresa tu nueva contraseña corporativa para completar la recuperación.");
      }
    });

    async function checkExistingSession() {
      try {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const urlError = params.get("error") ?? hashParams.get("error");
        const urlErrorCode = params.get("error_code") ?? hashParams.get("error_code");
        const code = params.get("code");
        const tokenHash = params.get("token_hash");
        const otpType = params.get("type");

        if (urlError || urlErrorCode) {
          setMode("forgot");
          setAuthError(
            urlErrorCode === "otp_expired"
              ? "El enlace de recuperación ha expirado o ya fue utilizado. Solicita uno nuevo."
              : "El enlace de recuperación es inválido. Solicita un nuevo enlace.",
          );
          return;
        }

        if (inactivo) {
          setAuthError("Tu usuario corporativo se encuentra inactivo. Contacta al administrador.");
        }

        if (code) {
          const verified = await resolveRecoveryCodeOnce(supabase, code);
          if (!active) return;
          if (!verified) {
            setMode("forgot");
            setAuthError(
              "El enlace de recuperación es inválido o ha expirado. Solicita uno nuevo.",
            );
            return;
          }
          window.history.replaceState({}, "", "/login?mode=reset");
          setMode("reset");
          setAuthError(null);
          setAuthSuccess("Enlace verificado. Ingresa tu nueva contraseña corporativa.");
          return;
        }

        if (tokenHash && otpType === "recovery") {
          const {
            data: { user: preUser },
          } = await supabase.auth.getUser();
          if (!preUser) {
            const { error: otpError } = await supabase.auth.verifyOtp({
              token_hash: tokenHash,
              type: "recovery",
            });
            if (!active) return;
            if (otpError) {
              const {
                data: { user: postUser },
              } = await supabase.auth.getUser();
              if (!postUser) {
                setMode("forgot");
                setAuthError(
                  "El enlace de recuperación es inválido o ha expirado. Solicita uno nuevo.",
                );
                return;
              }
            }
          }
          window.history.replaceState({}, "", "/login?mode=reset");
          setMode("reset");
          setAuthError(null);
          setAuthSuccess("Enlace verificado. Ingresa tu nueva contraseña corporativa.");
          return;
        }

        if (resetMode) {
          const hasHashToken = hashParams.has("access_token");
          const {
            data: { user: resetUser },
          } = await supabase.auth.getUser();
          if (!active) return;
          if (!resetUser && !hasHashToken) {
            setMode("forgot");
            setAuthError(
              "Tu enlace de recuperación expiró o ya fue utilizado. Solicita uno nuevo.",
            );
            return;
          }
          setMode("reset");
          return;
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active || !user) return;

        const response = await fetch("/api/users/me", { cache: "no-store" });
        if (!active || !response.ok) return;

        const data = (await response.json()) as { user?: ApiUserRecord };
        if (!active || !data.user) return;

        if (completar || data.user.primer_ingreso_completado === false) {
          setProfile(toFirstLoginProfile(data.user));
          setMode("first-login");
        }
      } catch {
        // Ignorar errores silenciosos al verificar sesión inicial.
      }
    }

    void checkExistingSession();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // RFC-0060B: Sincronizar y actualizar contador regresivo MM:SS basado en timestamp real.
  useEffect(() => {
    const syncTick = () => {
      const targetMs = cooldownUntilMs ?? readStoredCooldownUntilMs();
      if (!targetMs) {
        setCooldownRemainingSec(0);
        return;
      }
      if (cooldownUntilMs === null) {
        setCooldownUntilMs(targetMs);
      }
      const remaining = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
      setCooldownRemainingSec(remaining);
      if (remaining <= 0) {
        clearStoredCooldownUntilMs();
        setCooldownUntilMs(null);
      }
    };

    const initialTimer = window.setTimeout(syncTick, 0);
    const interval = window.setInterval(syncTick, 1000);
    const onVisibilityOrFocus = () => syncTick();
    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
    };
  }, [cooldownUntilMs]);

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
      const { data: signInData, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setAuthError(mapSupabaseAuthError(error.message));
        return;
      }

      if (signInData.user?.user_metadata?.must_change_password === true) {
        setMode("reset");
        setAuthError(null);
        setAuthSuccess(
          "Tu cuenta utiliza una contraseña temporal. Establece una contraseña individual para continuar.",
        );
        return;
      }

      const meResponse = await fetch("/api/users/me", { cache: "no-store" });
      const meData = (await meResponse.json().catch(() => ({}))) as {
        user?: ApiUserRecord;
        error?: string;
      };

      if (!meResponse.ok || !meData.user) {
        await supabase.auth.signOut();
        setAuthError(
          meData.error ??
            "No se pudo verificar tu perfil corporativo. Inténtalo nuevamente.",
        );
        return;
      }

      if (meData.user.estado && meData.user.estado !== "Activo") {
        await supabase.auth.signOut();
        setAuthError("Tu usuario corporativo no está activo. Contacta al administrador.");
        return;
      }

      if (!meData.user.rol || !meData.user.academia_principal) {
        await supabase.auth.signOut();
        setAuthError("Tu usuario no tiene un rol o academia asignada en Supabase.");
        return;
      }

      if (meData.user.primer_ingreso_completado === false) {
        setProfile(toFirstLoginProfile(meData.user));
        setProfileFeedback(null);
        setMode("first-login");
        return;
      }

      setAuthSuccess("Acceso verificado. Redirigiendo a ATENEA...");
      window.location.assign("/");
    } catch {
      setAuthError(
        "Ocurrió un problema inesperado al validar tus credenciales. Inténtalo nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleForgotSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cooldownRemainingSec > 0) return;
    setAuthError(null);
    setAuthSuccess(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setAuthError("Ingresa tu correo corporativo para enviarte el enlace de recuperación.");
      return;
    }
    if (!supabaseConfigured()) {
      setAuthError("El servicio de autenticación aún no está configurado en este entorno.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: getResetRedirectUrl(),
      });
      if (error) {
        const lower = error.message.toLowerCase();
        if (error.status === 429 || lower.includes("rate limit") || lower.includes("too many")) {
          const waitSec = extractVerifiableCooldownSeconds(error);
          if (waitSec !== null && waitSec > 0) {
            const until = Date.now() + waitSec * 1000;
            saveStoredCooldownUntilMs(until);
            setCooldownUntilMs(until);
            setCooldownRemainingSec(waitSec);
            setAuthError("Has alcanzado el límite temporal de solicitudes.");
          } else {
            clearStoredCooldownUntilMs();
            setCooldownUntilMs(null);
            setCooldownRemainingSec(0);
            setAuthError(
              "Supabase ha limitado temporalmente las solicitudes. El tiempo exacto de espera no está disponible.",
            );
          }
          return;
        }
        if (lower.includes("network") || lower.includes("fetch")) {
          setAuthError("No se pudo conectar con el servicio de autenticación. Verifica tu conexión.");
          return;
        }
        setAuthError("No se pudo procesar la solicitud de recuperación. Inténtalo nuevamente.");
        return;
      }
      clearStoredCooldownUntilMs();
      setCooldownUntilMs(null);
      setCooldownRemainingSec(0);
      setAuthSuccess(
        "Si el correo está registrado en ATENEA, recibirás un enlace para restablecer tu contraseña.",
      );
    } catch {
      setAuthError("Error de conexión al solicitar recuperación de contraseña.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (newPassword.length < 8) {
      setAuthError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthError("Las contraseñas no coinciden.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
        data: { must_change_password: false },
      });
      if (error) {
        const lower = error.message.toLowerCase();
        if (lower.includes("session") || lower.includes("expired") || lower.includes("jwt")) {
          setAuthError("Tu sesión de recuperación expiró. Solicita un nuevo enlace.");
        } else if (lower.includes("same_password") || lower.includes("different")) {
          setAuthError("La nueva contraseña debe ser diferente a la contraseña anterior.");
        } else {
          setAuthError("No se pudo actualizar la contraseña. Solicita un nuevo enlace.");
        }
        return;
      }
      setAuthSuccess("Contraseña actualizada correctamente. Redirigiendo a ATENEA...");
      window.location.assign("/");
    } catch {
      setAuthError("Error de conexión al actualizar la contraseña.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileFeedback(null);

    const nombres = profile.nombres.trim();
    const apellidos = profile.apellidos.trim();
    const numeroDocumento = profile.numeroDocumento.trim();
    const cargo = profile.cargo.trim();
    const equipo = profile.equipo.trim();

    if (!nombres || !apellidos || !numeroDocumento || !cargo || !equipo) {
      setProfileFeedback({
        tone: "note",
        message: "Completa todos los campos obligatorios del perfil corporativo.",
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const response = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombres,
          apellidos,
          tipo_documento: profile.tipoDocumento,
          numero_documento: numeroDocumento,
          cargo,
          equipo,
          academia_principal: profile.academiaPrincipal,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        user?: ApiUserRecord;
        error?: string;
      };

      if (!response.ok) {
        setProfileFeedback({
          tone: "note",
          message:
            data.error ??
            "No se pudo guardar tu perfil corporativo. Verifica los datos e inténtalo nuevamente.",
        });
        return;
      }

      setProfileFeedback({
        tone: "info",
        message: "Perfil corporativo guardado correctamente. Redirigiendo a ATENEA...",
      });
      window.location.assign("/");
    } catch {
      setProfileFeedback({
        tone: "note",
        message:
          "Ocurrió un error de conexión al guardar tu perfil. Inténtalo nuevamente.",
      });
    } finally {
      setIsSavingProfile(false);
    }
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

        <div className="flex flex-1 flex-col items-center justify-center gap-lg text-center">
          <span className="inline-flex w-fit items-center gap-2xs rounded-pill border border-white/15 bg-white/8 px-sm py-3xs text-micro font-medium uppercase tracking-eyebrow text-win-orange">
            <ShieldCheck aria-hidden="true" className="size-3" />
            Acceso corporativo
          </span>

          <Image
            src="/brand/atenea_logo_casco_v2.png"
            alt="ATENEA"
            width={400}
            height={400}
            priority
            className="mx-auto h-auto w-full max-w-[300px] object-contain"
          />
        </div>

        <div className="flex items-center justify-center gap-sm border-t border-white/12 pt-lg">
          <div className="inline-flex items-center rounded-md bg-white/95 px-xs py-[3px]">
            <Image
              src="/brand/Logo_WIN.png"
              alt="WIN"
              width={950}
              height={390}
              className="h-4 w-auto object-contain"
            />
          </div>
          <p className="text-micro text-white/60">Win Internet © 2026</p>
        </div>
      </aside>

      {/* Panel de formulario */}
      <div className="flex flex-col justify-between gap-xl p-2xl sm:p-4xl">
        <div className="flex flex-col gap-xl">
          <div className="flex flex-wrap items-center justify-between gap-sm border-b border-line pb-lg">
            <div>
              <h2 className="font-display text-h2 text-ink">
                {mode === "login"
                  ? "Iniciar sesión"
                  : mode === "forgot"
                    ? "Recuperar contraseña"
                    : mode === "reset"
                      ? "Restablecer contraseña"
                      : "Primer ingreso — Completar perfil corporativo"}
              </h2>
              <p className="mt-3xs text-meta text-ink-muted">
                {mode === "login"
                  ? "Usa tu correo corporativo asignado para ingresar."
                  : mode === "forgot"
                    ? "Te enviaremos un enlace de recuperación a tu correo corporativo."
                    : mode === "reset"
                      ? "Define tu nueva contraseña corporativa (mínimo 8 caracteres)."
                      : "Completa tus datos corporativos para activar tu acceso en ATENEA."}
              </p>
            </div>

            {mode !== "login" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setAuthError(null);
                  setAuthSuccess(null);
                  setProfileFeedback(null);
                }}
                className="inline-flex cursor-pointer items-center gap-2xs rounded-pill border border-line-strong bg-white px-md py-2xs text-meta font-medium text-ink transition-colors duration-(--motion-fast) hover:border-win-orange hover:text-win-orange-deep"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Volver al inicio de sesión
              </button>
            ) : null}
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
                    placeholder="capa01@formacionwin.pe"
                    required
                    className={cn(INPUT_CLASS, "pl-[38px]")}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2xs">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className={LABEL_CLASS}>
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setAuthError(null);
                      setAuthSuccess(null);
                    }}
                    className="cursor-pointer text-meta font-medium text-win-orange-deep hover:underline"
                  >
                    Olvidé mi contraseña
                  </button>
                </div>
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
          ) : mode === "forgot" ? (
            <form onSubmit={handleForgotSubmit} className="flex flex-col gap-lg" noValidate>
              <div className="flex flex-col gap-2xs">
                <label htmlFor="forgot-email" className={LABEL_CLASS}>
                  Correo corporativo
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-faint"
                  />
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="capa01@formacionwin.pe"
                    required
                    className={cn(INPUT_CLASS, "pl-[38px]")}
                  />
                </div>
              </div>

              {cooldownRemainingSec > 0 ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-[var(--radius-panel)] border border-win-orange/30 bg-win-orange/10 px-lg py-md text-meta text-ink"
                >
                  <p className="font-semibold text-win-orange-deep">
                    Podrás solicitar otro enlace en: {formatCountdownMmSs(cooldownRemainingSec)}
                  </p>
                </div>
              ) : null}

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
                disabled={isSubmitting || cooldownRemainingSec > 0}
                className="mt-xs h-(--control-md) w-full text-cta"
              >
                <KeyRound aria-hidden="true" className="size-4" />
                {cooldownRemainingSec > 0
                  ? `Espera ${formatCountdownMmSs(cooldownRemainingSec)}`
                  : isSubmitting
                    ? "Enviando enlace..."
                    : "Enviar enlace de recuperación"}
              </Button>
            </form>
          ) : mode === "reset" ? (
            <form onSubmit={handleResetSubmit} className="flex flex-col gap-lg" noValidate>
              <div className="flex flex-col gap-2xs">
                <label htmlFor="reset-password" className={LABEL_CLASS}>
                  Nueva contraseña
                </label>
                <input
                  id="reset-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  required
                  minLength={8}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-2xs">
                <label htmlFor="reset-confirm-password" className={LABEL_CLASS}>
                  Confirmar contraseña
                </label>
                <input
                  id="reset-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repite tu nueva contraseña"
                  required
                  minLength={8}
                  className={INPUT_CLASS}
                />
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
                {isSubmitting ? "Actualizando..." : "Guardar nueva contraseña"}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleProfileSubmit}
              className="flex flex-col gap-md"
              noValidate
            >
              <Notice tone="insight" title="Primer ingreso">
                Verifica tu correo y rol asignado y completa tus datos corporativos para
                continuar.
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
                    <option value="PTP">PTP</option>
                    <option value="CE">CE</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-dni-ce" className={LABEL_CLASS}>
                    Número de documento ({profile.tipoDocumento})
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
                    readOnly
                    aria-readonly="true"
                    className={READONLY_INPUT_CLASS}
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

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-academia" className={LABEL_CLASS}>
                    Campaña o academia
                  </label>
                  <select
                    id="profile-academia"
                    value={profile.academiaPrincipal}
                    onChange={(event) =>
                      updateProfileField(
                        "academiaPrincipal",
                        event.target.value as AcademyId,
                      )
                    }
                    className={INPUT_CLASS}
                  >
                    {FIRST_LOGIN_ACADEMIES.map((ac) => (
                      <option key={ac.id} value={ac.id}>
                        {ac.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2xs">
                  <label htmlFor="profile-rol" className={LABEL_CLASS}>
                    Rol asignado
                  </label>
                  <input
                    id="profile-rol"
                    type="text"
                    value={profile.rol}
                    readOnly
                    aria-readonly="true"
                    className={READONLY_INPUT_CLASS}
                  />
                </div>
              </div>

              {profileFeedback ? (
                <Notice tone={profileFeedback.tone}>{profileFeedback.message}</Notice>
              ) : null}

              <Button
                type="submit"
                variant="dark"
                disabled={isSavingProfile}
                className="mt-xs h-(--control-md) w-full text-cta"
              >
                {isSavingProfile
                  ? "Guardando perfil..."
                  : "Guardar perfil y continuar"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
