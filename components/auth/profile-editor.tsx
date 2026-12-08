"use client";

import { LogOut, Save, ShieldCheck, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { useRole } from "@/components/auth/role-context";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";

type DocumentType = "DNI" | "CE";
type CorporateRole = "Administrador" | "Supervisor" | "Asesor";

type CorporateProfileForm = {
  nombres: string;
  apellidos: string;
  tipoDocumento: DocumentType;
  numeroDocumento: string;
  correo: string;
  cargo: string;
  equipo: string;
  rol: CorporateRole;
  estado: string;
};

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
};

const INITIAL_FORM: CorporateProfileForm = {
  nombres: "",
  apellidos: "",
  tipoDocumento: "DNI",
  numeroDocumento: "",
  correo: "",
  cargo: "",
  equipo: "",
  rol: "Asesor",
  estado: "Activo",
};

const INPUT_CLASS =
  "h-(--control-md) w-full rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-body text-ink " +
  "transition-[border-color,box-shadow] duration-(--motion-fast) ease-out " +
  "focus:border-win-orange focus:outline-none focus:shadow-[var(--focus-ring)]";

const READONLY_INPUT_CLASS =
  "h-(--control-md) w-full rounded-[var(--radius-field)] border border-line bg-ground px-md text-body text-ink-muted cursor-not-allowed";

const LABEL_CLASS = "text-label font-medium text-ink";

function mapApiUserToForm(user: ApiUserRecord): CorporateProfileForm {
  const rol: CorporateRole =
    user.rol === "Administrador" || user.rol === "Supervisor" || user.rol === "Asesor"
      ? user.rol
      : "Asesor";

  return {
    nombres: user.nombres ?? "",
    apellidos: user.apellidos ?? "",
    tipoDocumento: user.tipo_documento === "CE" ? "CE" : "DNI",
    numeroDocumento: user.numero_documento ?? "",
    correo: user.correo ?? "",
    cargo: user.cargo ?? "",
    equipo: user.equipo ?? "",
    rol,
    estado: user.estado ?? "Activo",
  };
}

/**
 * Editor de perfil corporativo autenticado (`/perfil`) con cierre de sesión
 * y respaldo informativo cuando la aplicación corre en modo demostración.
 */
export function ProfileEditor() {
  const router = useRouter();
  const { isAuthenticated } = useRole();
  const configured = supabaseConfigured();

  const [form, setForm] = useState<CorporateProfileForm>(INITIAL_FORM);
  const [isLoading, setIsLoading] = useState(configured);
  const [isUnauthenticated, setIsUnauthenticated] = useState(!configured);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "info" | "note";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!configured) {
      return;
    }

    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/users/me", { cache: "no-store" });
        if (!active) return;

        if (response.status === 401) {
          setIsUnauthenticated(true);
          return;
        }

        const data = (await response.json().catch(() => ({}))) as {
          user?: ApiUserRecord;
          error?: string;
        };

        if (!response.ok || !data.user) {
          setFeedback({
            tone: "note",
            message:
              data.error ??
              "No se pudo cargar tu perfil corporativo. Inténtalo nuevamente.",
          });
          return;
        }

        setIsUnauthenticated(false);
        setForm(mapApiUserToForm(data.user));
      } catch {
        if (!active) return;
        setFeedback({
          tone: "note",
          message:
            "Ocurrió un error de conexión al consultar tu perfil corporativo.",
        });
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [configured, isAuthenticated]);

  function updateField<K extends keyof CorporateProfileForm>(
    key: K,
    value: CorporateProfileForm[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const nombres = form.nombres.trim();
    const apellidos = form.apellidos.trim();
    const numeroDocumento = form.numeroDocumento.trim();
    const cargo = form.cargo.trim();
    const equipo = form.equipo.trim();

    if (!nombres || !apellidos || !numeroDocumento || !cargo || !equipo) {
      setFeedback({
        tone: "note",
        message: "Completa todos los campos obligatorios antes de guardar.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombres,
          apellidos,
          tipo_documento: form.tipoDocumento,
          numero_documento: numeroDocumento,
          cargo,
          equipo,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        user?: ApiUserRecord;
        error?: string;
      };

      if (!response.ok) {
        setFeedback({
          tone: "note",
          message:
            data.error ??
            "No se pudieron guardar los cambios del perfil corporativo.",
        });
        return;
      }

      if (data.user) {
        setForm(mapApiUserToForm(data.user));
      }
      setFeedback({
        tone: "info",
        message: "Tus datos corporativos se actualizaron correctamente.",
      });
      window.dispatchEvent(new Event("atenea:profile-updated"));
      router.refresh();
    } catch {
      setFeedback({
        tone: "note",
        message:
          "Ocurrió un error de conexión al guardar los cambios. Inténtalo nuevamente.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    if (!configured) return;
    setIsSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (isLoading) {
    return (
      <Card
        eyebrow="Ficha corporativa"
        title="Cargando perfil..."
        description="Obteniendo tu información desde ATENEA."
      >
        <div className="grid gap-md sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-(--control-md) animate-pulse rounded-[var(--radius-field)] bg-ground"
            />
          ))}
        </div>
      </Card>
    );
  }

  if (isUnauthenticated) {
    return (
      <Card
        eyebrow="Modo demostración"
        title="Sesión corporativa no iniciada"
        description="Inicia sesión con tu correo corporativo para consultar y actualizar tu perfil."
        action={<Badge tone="note">Sin sesión activa</Badge>}
      >
        <Notice tone="note" title="Acceso en modo demostración">
          Actualmente estás navegando sin una sesión autenticada en Supabase. Para
          gestionar tu ficha corporativa, ingresa con tus credenciales WIN.
        </Notice>

        <div className="flex flex-wrap items-center gap-sm pt-xs">
          <ButtonLink href="/login" variant="primary">
            Ir a iniciar sesión
          </ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <Card
      eyebrow="Ficha corporativa"
      title={`${form.nombres || "Usuario"} ${form.apellidos}`.trim()}
      description="Actualiza tus datos personales y de equipo. El correo y rol asignado son administrados por el sistema."
      action={
        <div className="flex flex-wrap items-center gap-xs">
          <Badge tone="orange">{form.rol}</Badge>
          <Badge tone={form.estado === "Activo" ? "ready" : "note"}>
            {form.estado}
          </Badge>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-lg" noValidate>
        <div className="grid gap-md sm:grid-cols-2">
          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-nombres" className={LABEL_CLASS}>
              Nombres
            </label>
            <input
              id="perfil-nombres"
              type="text"
              value={form.nombres}
              onChange={(event) => updateField("nombres", event.target.value)}
              placeholder="Ej. María Fernanda"
              required
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-apellidos" className={LABEL_CLASS}>
              Apellidos
            </label>
            <input
              id="perfil-apellidos"
              type="text"
              value={form.apellidos}
              onChange={(event) => updateField("apellidos", event.target.value)}
              placeholder="Ej. Quispe Torres"
              required
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-tipo-doc" className={LABEL_CLASS}>
              Tipo de documento
            </label>
            <select
              id="perfil-tipo-doc"
              value={form.tipoDocumento}
              onChange={(event) =>
                updateField("tipoDocumento", event.target.value as DocumentType)
              }
              className={INPUT_CLASS}
            >
              <option value="DNI">DNI</option>
              <option value="CE">CE</option>
            </select>
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-dni-ce" className={LABEL_CLASS}>
              DNI o CE
            </label>
            <input
              id="perfil-dni-ce"
              type="text"
              value={form.numeroDocumento}
              onChange={(event) =>
                updateField("numeroDocumento", event.target.value)
              }
              placeholder={form.tipoDocumento === "DNI" ? "12345678" : "001234567"}
              required
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-cargo" className={LABEL_CLASS}>
              Cargo
            </label>
            <input
              id="perfil-cargo"
              type="text"
              value={form.cargo}
              onChange={(event) => updateField("cargo", event.target.value)}
              placeholder="Ej. Asesor Comercial"
              required
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-equipo" className={LABEL_CLASS}>
              Equipo
            </label>
            <input
              id="perfil-equipo"
              type="text"
              value={form.equipo}
              onChange={(event) => updateField("equipo", event.target.value)}
              placeholder="Ej. Ventas Fiber Lima"
              required
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-correo" className={LABEL_CLASS}>
              Correo corporativo
            </label>
            <input
              id="perfil-correo"
              type="email"
              value={form.correo}
              readOnly
              aria-readonly="true"
              className={READONLY_INPUT_CLASS}
            />
          </div>

          <div className="flex flex-col gap-2xs">
            <label htmlFor="perfil-rol" className={LABEL_CLASS}>
              Rol asignado
            </label>
            <div className="relative">
              <ShieldCheck
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-md size-4 -translate-y-1/2 text-ink-faint"
              />
              <input
                id="perfil-rol"
                type="text"
                value={form.rol}
                readOnly
                aria-readonly="true"
                className={`${READONLY_INPUT_CLASS} pl-[38px]`}
              />
            </div>
          </div>
        </div>

        {feedback ? (
          <Notice tone={feedback.tone}>{feedback.message}</Notice>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-md border-t border-line pt-lg">
          <Button
            type="button"
            variant="secondary"
            disabled={isSigningOut}
            onClick={handleSignOut}
            icon={<LogOut aria-hidden="true" className="size-4" />}
          >
            {isSigningOut ? "Cerrando sesión..." : "Cerrar sesión"}
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={isSaving}
            icon={
              isSaving ? (
                <UserCheck aria-hidden="true" className="size-4" />
              ) : (
                <Save aria-hidden="true" className="size-4" />
              )
            }
          >
            {isSaving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
