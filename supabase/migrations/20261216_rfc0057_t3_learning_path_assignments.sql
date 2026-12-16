-- RFC-0057-T3: Completar Rutas de Aprendizaje con datos reales en Supabase
-- Extiende learning_path_assignments con academy, team_id y notes, y actualiza RLS
-- para soportar auth_user_id del asesor y relación real supervisor/equipo en public.users.

ALTER TABLE public.learning_path_assignments
  ADD COLUMN IF NOT EXISTS academy TEXT,
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS notes TEXT;

CREATE INDEX IF NOT EXISTS lp_assignments_auth_user_idx
  ON public.learning_path_assignments (auth_user_id);

CREATE INDEX IF NOT EXISTS lp_assignments_academy_idx
  ON public.learning_path_assignments (academy);

CREATE INDEX IF NOT EXISTS lp_assignments_team_id_idx
  ON public.learning_path_assignments (team_id);

DROP POLICY IF EXISTS "lp_assignments_select_policy" ON public.learning_path_assignments;
CREATE POLICY "lp_assignments_select_policy"
  ON public.learning_path_assignments
  FOR SELECT
  TO authenticated
  USING (
    current_user_role() = 'administrador'::text
    OR user_id = auth.uid()
    OR auth_user_id = auth.uid()
    OR advisor_id = current_user_advisor_id()
    OR (
      current_user_role() = 'supervisor'::text
      AND (
        EXISTS (
          SELECT 1
          FROM public.users u
          WHERE u.auth_user_id = learning_path_assignments.auth_user_id
            AND u.supervisor_auth_user_id = auth.uid()
        )
        OR (team IS NOT NULL AND team = current_user_team())
      )
    )
  );

DROP POLICY IF EXISTS "lp_assignments_update_policy" ON public.learning_path_assignments;
CREATE POLICY "lp_assignments_update_policy"
  ON public.learning_path_assignments
  FOR UPDATE
  TO authenticated
  USING (
    current_user_role() = 'administrador'::text
    OR user_id = auth.uid()
    OR auth_user_id = auth.uid()
    OR advisor_id = current_user_advisor_id()
    OR (
      current_user_role() = 'supervisor'::text
      AND EXISTS (
        SELECT 1
        FROM public.users u
        WHERE u.auth_user_id = learning_path_assignments.auth_user_id
          AND u.supervisor_auth_user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    current_user_role() = 'administrador'::text
    OR user_id = auth.uid()
    OR auth_user_id = auth.uid()
    OR advisor_id = current_user_advisor_id()
    OR (
      current_user_role() = 'supervisor'::text
      AND EXISTS (
        SELECT 1
        FROM public.users u
        WHERE u.auth_user_id = learning_path_assignments.auth_user_id
          AND u.supervisor_auth_user_id = auth.uid()
      )
    )
  );
