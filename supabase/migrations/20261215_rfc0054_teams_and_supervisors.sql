-- RFC-0054: Separación de gestión de equipos y supervisores
-- Crea el catálogo reutilizable public.teams usando únicamente los equipos reales
-- existentes en public.users.equipo (sin inventar equipos ficticios), y añade
-- la relación independiente public.users.team_id -> public.teams(id).

CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT teams_name_not_empty CHECK (btrim(name) <> '')
);

CREATE UNIQUE INDEX IF NOT EXISTS teams_name_lower_idx
  ON public.teams (lower(btrim(name)));

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "teams_select_authenticated" ON public.teams;
CREATE POLICY "teams_select_authenticated"
  ON public.teams
  FOR SELECT
  TO authenticated
  USING (true);

-- Poblar exclusivamente con los valores reales no vacíos de public.users.equipo
INSERT INTO public.teams (name)
SELECT DISTINCT btrim(equipo)
FROM public.users
WHERE equipo IS NOT NULL
  AND btrim(equipo) <> ''
ON CONFLICT (name) DO NOTHING;

-- Añadir FK independiente de equipo a public.users (no mezclar con supervisor_auth_user_id)
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL;

-- Backfill de team_id para los usuarios que ya tienen un equipo asignado
UPDATE public.users u
SET team_id = t.id
FROM public.teams t
WHERE u.team_id IS NULL
  AND u.equipo IS NOT NULL
  AND btrim(u.equipo) <> ''
  AND btrim(u.equipo) = t.name;

-- Índices independientes para consultas de equipo y supervisor
CREATE INDEX IF NOT EXISTS users_team_id_idx
  ON public.users (team_id);

CREATE INDEX IF NOT EXISTS users_supervisor_auth_user_id_idx
  ON public.users (supervisor_auth_user_id);
