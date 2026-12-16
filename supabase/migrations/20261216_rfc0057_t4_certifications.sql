-- RFC-0057-T4: Completar Prioridad 4 - Certificaciones Automáticas
-- 1. Amplía public.certifications con estados 'No aprobada' y 'Anulada', trazabilidad de regla/examen/anulación y RLS por auth_user_id y supervisor.
-- 2. Crea public.certification_rules configurable por academia/nivel sin inventar notas mínimas aprobatorias (min_score NULL, is_approved FALSE hasta aprobación administrativa).

ALTER TABLE public.certifications
  DROP CONSTRAINT IF EXISTS certifications_status_check;

ALTER TABLE public.certifications
  ADD CONSTRAINT certifications_status_check
  CHECK (status = ANY (ARRAY['Pendiente'::text, 'En curso'::text, 'Aprobada'::text, 'No aprobada'::text, 'Vencida'::text, 'Anulada'::text]));

CREATE TABLE IF NOT EXISTS public.certification_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  academy TEXT NOT NULL CHECK (academy = ANY (ARRAY['comercial'::text, 'atc'::text, 'fidelizaciones'::text, 'reclamos'::text, 'atencion-tecnologica'::text])),
  level TEXT NOT NULL,
  learning_path_id TEXT REFERENCES public.learning_paths(id) ON DELETE SET NULL,
  min_score NUMERIC NULL CHECK (min_score IS NULL OR (min_score >= 0 AND min_score <= 100)),
  requires_exam BOOLEAN NOT NULL DEFAULT TRUE,
  requires_completed_path BOOLEAN NOT NULL DEFAULT FALSE,
  validity_days INTEGER NULL CHECK (validity_days IS NULL OR validity_days > 0),
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by UUID NULL,
  approved_at TIMESTAMPTZ NULL,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (academy, level)
);

ALTER TABLE public.certification_rules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "certification_rules_select_authenticated" ON public.certification_rules;
CREATE POLICY "certification_rules_select_authenticated"
  ON public.certification_rules
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "certification_rules_manage_admin" ON public.certification_rules;
CREATE POLICY "certification_rules_manage_admin"
  ON public.certification_rules
  FOR ALL
  TO authenticated
  USING (current_user_role() = 'administrador'::text)
  WITH CHECK (current_user_role() = 'administrador'::text);

ALTER TABLE public.certifications
  ADD COLUMN IF NOT EXISTS rule_id UUID REFERENCES public.certification_rules(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS exam_assignment_id UUID REFERENCES public.exam_assignments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS learning_path_id TEXT REFERENCES public.learning_paths(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS min_score_required NUMERIC NULL,
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS revoked_by UUID NULL,
  ADD COLUMN IF NOT EXISTS revoked_reason TEXT NULL;

CREATE INDEX IF NOT EXISTS certifications_auth_user_idx ON public.certifications (auth_user_id);
CREATE INDEX IF NOT EXISTS certifications_identity_idx ON public.certifications (advisor_identity_id);
CREATE INDEX IF NOT EXISTS certifications_academy_status_idx ON public.certifications (academy, status);

DROP POLICY IF EXISTS "certifications_select_policy" ON public.certifications;
CREATE POLICY "certifications_select_policy"
  ON public.certifications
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
          WHERE u.auth_user_id = certifications.auth_user_id
            AND u.supervisor_auth_user_id = auth.uid()
        )
        OR (team IS NOT NULL AND team = current_user_team())
      )
    )
  );

-- Sembrar únicamente las reglas estructurales vinculadas a las rutas oficiales existentes,
-- dejando min_score = NULL e is_approved = FALSE hasta aprobación oficial del Administrador.
INSERT INTO public.certification_rules (name, academy, level, learning_path_id, min_score, requires_exam, requires_completed_path, is_approved, notes)
SELECT
  lp.title || ' · Certificación',
  lp.academy,
  lp.level,
  lp.id,
  NULL,
  TRUE,
  FALSE,
  FALSE,
  'Pendiente de configuración y aprobación oficial de nota mínima por el Administrador.'
FROM public.learning_paths lp
ON CONFLICT (academy, level) DO NOTHING;
