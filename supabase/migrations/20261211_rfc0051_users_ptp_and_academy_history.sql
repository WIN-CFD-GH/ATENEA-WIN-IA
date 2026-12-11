-- RFC-0051: Soporte de PTP en tipo_documento, historial de asignaciones de academia y RLS de trazabilidad

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_tipo_documento_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_tipo_documento_check
  CHECK (tipo_documento IN ('DNI', 'PTP', 'CE'));

CREATE TABLE IF NOT EXISTS public.user_academy_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  previous_academy TEXT,
  new_academy TEXT NOT NULL,
  previous_enabled TEXT[],
  new_enabled TEXT[] NOT NULL,
  changed_by UUID,
  changed_by_email TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_academy_history_user_id
  ON public.user_academy_history (user_id, created_at DESC);

ALTER TABLE public.user_academy_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_academy_history_select_policy ON public.user_academy_history;
CREATE POLICY user_academy_history_select_policy
  ON public.user_academy_history
  FOR SELECT
  USING (
    current_corporate_role() = 'Administrador'
    OR user_id IN (SELECT id FROM public.users WHERE auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS user_academy_history_insert_policy ON public.user_academy_history;
CREATE POLICY user_academy_history_insert_policy
  ON public.user_academy_history
  FOR INSERT
  WITH CHECK (
    current_corporate_role() = 'Administrador'
    OR user_id IN (SELECT id FROM public.users WHERE auth_user_id = auth.uid())
  );

CREATE OR REPLACE FUNCTION public.log_user_academy_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_id UUID;
  actor_email TEXT;
BEGIN
  IF (OLD.academia_principal IS DISTINCT FROM NEW.academia_principal)
     OR (OLD.academias_habilitadas IS DISTINCT FROM NEW.academias_habilitadas) THEN
    actor_id := auth.uid();
    actor_email := COALESCE(
      NULLIF(auth.jwt() ->> 'email', ''),
      CASE WHEN actor_id IS NULL THEN 'system/admin' ELSE NULL END
    );
    INSERT INTO public.user_academy_history (
      user_id,
      previous_academy,
      new_academy,
      previous_enabled,
      new_enabled,
      changed_by,
      changed_by_email
    ) VALUES (
      NEW.id,
      OLD.academia_principal,
      NEW.academia_principal,
      OLD.academias_habilitadas,
      NEW.academias_habilitadas,
      actor_id,
      actor_email
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_log_user_academy_change ON public.users;
CREATE TRIGGER trg_log_user_academy_change
  AFTER UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.log_user_academy_change();
