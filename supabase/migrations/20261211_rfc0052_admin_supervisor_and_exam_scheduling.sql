-- RFC-0052: Vínculo explícito de supervisor y programación/hostilidad en Modo Examen

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS supervisor_auth_user_id UUID;

ALTER TABLE public.exam_assignments
  ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS hostility_level INTEGER NOT NULL DEFAULT 3 CHECK (hostility_level BETWEEN 1 AND 7),
  ADD COLUMN IF NOT EXISTS notes TEXT;
