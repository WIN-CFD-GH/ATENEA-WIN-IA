-- RFC-0057-T5: Completar Prioridad 7 - Modo Examen e Integración GPT
-- 1. Amplía public.exam_assignments con trazabilidad completa de inicio/fin, resultados GPT, incidencias técnicas, autorización de reinicio y cancelación.
-- 2. Vincula public.practice_sessions con exam_assignment_id, timestamps y metadatos del evaluador GPT.
-- 3. Previene duplicados activos por asesor + academia + escenario y refuerza RLS por rol/academia/equipo.

ALTER TABLE public.exam_assignments
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS practice_session_id TEXT NULL,
  ADD COLUMN IF NOT EXISTS overall_score NUMERIC NULL,
  ADD COLUMN IF NOT EXISTS gpt_evaluation JSONB NULL,
  ADD COLUMN IF NOT EXISTS gpt_model TEXT NULL,
  ADD COLUMN IF NOT EXISTS incident_reported BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS incident_reason TEXT NULL,
  ADD COLUMN IF NOT EXISTS incident_reported_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS restart_authorized_by UUID NULL,
  ADD COLUMN IF NOT EXISTS restart_authorized_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS supervisor_auth_user_id UUID NULL,
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS cancelled_by UUID NULL,
  ADD COLUMN IF NOT EXISTS cancelled_reason TEXT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS exam_assignments_active_unique_idx
  ON public.exam_assignments (auth_user_id, academy, COALESCE(scenario_id, ''))
  WHERE status IN ('pending', 'in_progress');

CREATE INDEX IF NOT EXISTS exam_assignments_auth_status_idx
  ON public.exam_assignments (auth_user_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS exam_assignments_supervisor_idx
  ON public.exam_assignments (supervisor_auth_user_id, academy, status);

ALTER TABLE public.practice_sessions
  ADD COLUMN IF NOT EXISTS exam_assignment_id UUID REFERENCES public.exam_assignments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS evaluator_model TEXT NULL,
  ADD COLUMN IF NOT EXISTS evaluator_provider TEXT NULL;

CREATE INDEX IF NOT EXISTS practice_sessions_exam_assignment_idx
  ON public.practice_sessions (exam_assignment_id);

ALTER TABLE public.exam_assignments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "exam_assignments_select_policy" ON public.exam_assignments;
CREATE POLICY "exam_assignments_select_policy"
  ON public.exam_assignments
  FOR SELECT
  TO authenticated
  USING (
    current_user_role() = 'administrador'::text
    OR auth_user_id = auth.uid()
    OR (
      current_user_role() = 'supervisor'::text
      AND (
        supervisor_auth_user_id = auth.uid()
        OR EXISTS (
          SELECT 1
          FROM public.users u
          WHERE u.auth_user_id = exam_assignments.auth_user_id
            AND u.supervisor_auth_user_id = auth.uid()
        )
      )
    )
  );

DROP POLICY IF EXISTS "exam_assignments_manage_admin" ON public.exam_assignments;
CREATE POLICY "exam_assignments_manage_admin"
  ON public.exam_assignments
  FOR ALL
  TO authenticated
  USING (current_user_role() = 'administrador'::text)
  WITH CHECK (current_user_role() = 'administrador'::text);
