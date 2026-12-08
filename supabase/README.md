# Supabase Database & Storage Architecture

This directory contains the PostgreSQL schema, Row Level Security (RLS) policies, seed data, and Storage layout for **Roleplay WIN IA**.

## Migrations

- [0001_initial_schema.sql](file:///c:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/supabase/migrations/0001_initial_schema.sql) — Core tables, constraints, indexes, `set_updated_at()` triggers, `handle_new_user()` auth trigger, RLS policies, and private Storage buckets.
- [0002_seed.sql](file:///c:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/supabase/migrations/0002_seed.sql) — Idempotent seed data for the 5 Comercial roleplay personas (`lib/mock/trainer.ts`), 10 ATC scenarios (`lib/mock/atc-trainer.ts`), and 4 learning paths (`lib/mock/learning-paths.ts`).

## Schema Overview

| Table | Purpose | Key Columns |
| --- | --- | --- |
| `profiles` | Extends `auth.users` with app role and advisor mapping | `id` (FK `auth.users`), `email`, `full_name`, `role` (`asesor` \| `supervisor` \| `administrador`), `advisor_id`, `team` |
| `personas` | Comercial roleplay personas & Admin AI personas | `id`, `academy`, `archetype`, `difficulty`, `opening_line`, `hidden` (`jsonb`), `focus_criteria`, `hostility_level`, `status` |
| `scenarios` | Comercial & ATC scenarios + hostility/protocol config | `id`, `name`, `academy`, `requires_identity_validation`, `requires_token`, `hidden` (`jsonb`), `protocol_ids`, `rubric_ids` |
| `calls` | Analyzed real Comercial & ATC calls | `id`, `rubric_type` (`comercial` \| `atc`), `advisor_id`, `transcripts` (`jsonb`), `scores` (`jsonb`), `outcome`, `overall_score` |
| `practice_sessions` | Voice practice & exam sessions | `id`, `academy`, `mode` (`training` \| `exam`), `advisor_id`, `persona_id`, `scenario_id`, `transcripts` (`jsonb`), `evaluation` (`jsonb`), `coaching_summary` (`jsonb`), `duration_sec`, `outcome` |
| `learning_paths` | Academy learning paths and modules | `id`, `academy`, `level`, `title`, `modules` (`jsonb`) |
| `learning_path_assignments` | Per-advisor path progress & assignments | `learning_path_id`, `advisor_id`, `module_statuses` (`jsonb`), `progress_percent`, `status` |
| `certifications` | Advisor certifications & exam outcomes | `id`, `academy`, `advisor_id`, `status` (`Pendiente` \| `En curso` \| `Aprobada` \| `Vencida`), `score`, `practice_session_id` |
| `knowledge_documents` | Metadata index for files stored in Supabase Storage | `academy`, `category`, `file_name`, `file_ext`, `storage_bucket`, `storage_path`, `size_bytes` |

### Triggers & RLS

- **`on_auth_user_created` (`handle_new_user`)**: Automatically inserts a row into `public.profiles` whenever a new user signs up in `auth.users`, reading optional `full_name`, `role`, `advisor_id`, and `team` from `raw_user_meta_data` (defaulting `role` to `asesor`).
- **`trg_*_updated_at` (`set_updated_at`)**: Automatically updates `updated_at = now()` on row updates.
- **Row Level Security (RLS)**:
  - **`asesor`**: Reads/creates/updates own `practice_sessions`, reads own `calls`, `learning_path_assignments` (can update progress), and `certifications`, and reads active `personas`, `scenarios`, `learning_paths`, and `atc-manuals`/`atc-protocols` knowledge documents.
  - **`supervisor`**: Reads team `profiles`, `calls`, `practice_sessions`, `learning_path_assignments` (can assign/update for team), `certifications`, and `atc-calls` documents.
  - **`administrador`**: Full management over `profiles`, `personas`, `scenarios`, `calls`, `practice_sessions`, `learning_paths`, `learning_path_assignments`, `certifications`, and `knowledge_documents`.

## Storage Buckets

All three buckets are created as **private** (`public = false`) in `0001_initial_schema.sql`:

| Bucket | Contents | Allowed Readers (RLS) |
| --- | --- | --- |
| `atc-calls` | Real ATC call recordings (`.wav`, `.mp3`, `.m4a`) — excluded from Git & Vercel | `supervisor`, `administrador` |
| `atc-manuals` | Process manuals & quality rubrics (`.md`, `.pdf`, `.docx`, `.xlsx`) | `asesor`, `supervisor`, `administrador` |
| `atc-protocols` | Official ATC protocols & speech guides (`.docx`, `.pdf`, `.md`) | `asesor`, `supervisor`, `administrador` |

## Applying Migrations

### Option A: Supabase CLI (Recommended)

1. Install the Supabase CLI and authenticate:
   ```powershell
   supabase login
   supabase link --project-ref <your-project-ref>
   ```
2. Push migrations (`0001_initial_schema.sql` and `0002_seed.sql`):
   ```powershell
   supabase db push
   ```

### Option B: Supabase Dashboard SQL Editor

1. Open **SQL Editor** in your Supabase project.
2. Run `supabase/migrations/0001_initial_schema.sql` in full.
3. Run `supabase/migrations/0002_seed.sql` in full.

## Uploading the 455 MB of `.wav` Recordings & Knowledge Assets

`conocimiento/atc/llamadas/` contains **21 `.wav` files (~455.15 MB)** that are excluded from Git (`.gitignore`) and Vercel (`.vercelignore`, `outputFileTracingExcludes`). Upload them directly to Supabase Storage so production deployments stay lightweight.

### 1. Upload `.wav` files to `atc-calls` via Supabase CLI

Using the Supabase CLI (`--experimental` storage commands or `ss` / Dashboard):

```powershell
# Upload all 21 .wav recordings into the atc-calls bucket
Get-ChildItem -Path "conocimiento\atc\llamadas" -Filter "*.wav" | ForEach-Object {
  supabase storage cp $_.FullName "ss:///atc-calls/$($_.Name)" --experimental
}
```

### 2. Upload manuals, quality rubrics, and protocols

```powershell
# Manuals & quality rubrics -> atc-manuals
Get-ChildItem -Path "conocimiento\atc\manuales-procesos" -File | ForEach-Object {
  supabase storage cp $_.FullName "ss:///atc-manuals/manuales-procesos/$($_.Name)" --experimental
}
supabase storage cp "conocimiento\atc\calidad\PAUTA_CALIDAD_ATC_V01.xlsx" "ss:///atc-manuals/calidad/PAUTA_CALIDAD_ATC_V01.xlsx" --experimental

# Protocols -> atc-protocols
Get-ChildItem -Path "conocimiento\atc\protocolos" -File | ForEach-Object {
  supabase storage cp $_.FullName "ss:///atc-protocols/$($_.Name)" --experimental
}
```

> [!TIP]
> For large `.wav` files (>50 MB per file), verify your Supabase project's **Storage global file size limit** in **Storage -> Settings** (Free tier defaults to 50 MB per object; Pro tier supports up to 50 GB with TUS resumable uploads). If any `.wav` file exceeds 50 MB on Free tier, transcode to `.mp3`/`.m4a` or increase the bucket limit on Pro.

### 3. Register uploaded files in `knowledge_documents`

After uploading objects to Storage, insert or sync their metadata rows in `public.knowledge_documents` (e.g. using `SUPABASE_SERVICE_ROLE_KEY` in a one-off admin script) so the app can list and generate signed URLs (`supabase.storage.from(bucket).createSignedUrl(path, 3600)`) for authorized users.
