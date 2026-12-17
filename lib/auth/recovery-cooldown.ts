export const RECOVERY_COOLDOWN_STORAGE_KEY = "atenea.recoveryCooldownUntilMs";

export interface RateLimitErrorLike {
  status?: number;
  message?: string;
  retryAfter?: unknown;
}

/**
 * Extrae únicamente un tiempo de espera verificable reportado por Supabase.
 * Devuelve `null` si no existe un dato oficial verificable (nunca inventa estimaciones).
 */
export function extractVerifiableCooldownSeconds(error: RateLimitErrorLike): number | null {
  if (typeof error.retryAfter === "number" && Number.isFinite(error.retryAfter) && error.retryAfter > 0) {
    return Math.ceil(error.retryAfter);
  }
  if (typeof error.retryAfter === "string") {
    const parsed = Number(error.retryAfter.trim());
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.ceil(parsed);
    }
  }

  const msg = typeof error.message === "string" ? error.message : "";
  const secMatch = /(?:after|in|en)\s+(\d+)\s*(?:seconds?|segundos?)\b/i.exec(msg);
  if (secMatch?.[1]) {
    const secs = Number(secMatch[1]);
    if (Number.isFinite(secs) && secs > 0) return Math.ceil(secs);
  }

  const minMatch = /(?:after|in|en)\s+(\d+)\s*(?:minutes?|minutos?)\b/i.exec(msg);
  if (minMatch?.[1]) {
    const mins = Number(minMatch[1]);
    if (Number.isFinite(mins) && mins > 0) return Math.ceil(mins * 60);
  }

  return null;
}

export function formatCountdownMmSs(remainingSeconds: number): string {
  const safe = Math.max(0, Math.ceil(remainingSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function readStoredCooldownUntilMs(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RECOVERY_COOLDOWN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= Date.now()) {
      window.localStorage.removeItem(RECOVERY_COOLDOWN_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredCooldownUntilMs(untilMs: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RECOVERY_COOLDOWN_STORAGE_KEY, String(untilMs));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function clearStoredCooldownUntilMs(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECOVERY_COOLDOWN_STORAGE_KEY);
  } catch {
    // Ignorar errores de almacenamiento
  }
}
