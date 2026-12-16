-- RFC-0057-T2: Normalización de identificador único para Atención Tecnológica ('atencion-tecnologica')
-- Amplía las restricciones CHECK para aceptar 'atencion-tecnologica' (manteniendo compatibilidad
-- con registros históricos 'at') y normaliza cualquier valor 'at' existente sin pérdida de datos.

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_academia_principal_check;
ALTER TABLE public.users
  ADD CONSTRAINT users_academia_principal_check
  CHECK (academia_principal = ANY (ARRAY['comercial'::text, 'atc'::text, 'fidelizaciones'::text, 'reclamos'::text, 'atencion-tecnologica'::text, 'at'::text]));

ALTER TABLE public.learning_paths DROP CONSTRAINT IF EXISTS learning_paths_academy_check;
ALTER TABLE public.learning_paths
  ADD CONSTRAINT learning_paths_academy_check
  CHECK (academy = ANY (ARRAY['comercial'::text, 'atc'::text, 'fidelizaciones'::text, 'reclamos'::text, 'atencion-tecnologica'::text, 'at'::text]));

ALTER TABLE public.certifications DROP CONSTRAINT IF EXISTS certifications_academy_check;
ALTER TABLE public.certifications
  ADD CONSTRAINT certifications_academy_check
  CHECK (academy = ANY (ARRAY['comercial'::text, 'atc'::text, 'fidelizaciones'::text, 'reclamos'::text, 'atencion-tecnologica'::text, 'at'::text]));

ALTER TABLE public.exam_assignments DROP CONSTRAINT IF EXISTS exam_assignments_academy_check;
ALTER TABLE public.exam_assignments
  ADD CONSTRAINT exam_assignments_academy_check
  CHECK (academy = ANY (ARRAY['comercial'::text, 'atc'::text, 'fidelizaciones'::text, 'reclamos'::text, 'atencion-tecnologica'::text, 'at'::text]));

-- Normalización segura e idempotente de registros 'at' -> 'atencion-tecnologica'
UPDATE public.users
SET academia_principal = 'atencion-tecnologica'
WHERE academia_principal = 'at';

UPDATE public.users
SET academias_habilitadas = array_replace(academias_habilitadas, 'at', 'atencion-tecnologica')
WHERE 'at' = ANY (academias_habilitadas);

UPDATE public.learning_paths
SET academy = 'atencion-tecnologica'
WHERE academy = 'at';

UPDATE public.certifications
SET academy = 'atencion-tecnologica'
WHERE academy = 'at';

UPDATE public.exam_assignments
SET academy = 'atencion-tecnologica'
WHERE academy = 'at';
