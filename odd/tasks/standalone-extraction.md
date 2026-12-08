# Standalone extraction: Roleplay WIN IA

## Objective

Turn the "Pilar 2 · Cómo llamar mejor" module of the local demo `C:\dev\gw-g4-demo`
into an independent project, `C:\dev\roleplay-win-ia`, ready to be pushed to its own
GitHub repository and worked on with a second person.

## Problem and why

The pillar lives inside a multi-pillar demo (leads, propensity model, marketing, ads).
A collaborator who only works on call coaching should not need the rest of the demo,
its data, or its environment variables.

## Scope

In:

- Call analysis: `/llamadas`, `/llamadas/[id]`, `/llamadas/insights`.
- Voice trainer / roleplay: `/entrenador`, `/entrenador/sesion/[personaId]`,
  `/entrenador/reportes/[sessionId]`.
- Supervisor coaching view: `/coaching`, `/coaching/[advisorId]`. It is a separate
  nav section in the source app, included because trainer reports link to it and it
  is built only on calls and trainer data (orchestrator decision, reversible).
- API routes: `/api/voice/*`, `/api/coach/*`, `/api/evaluate`.
- Shell (layout, sidebar, top bar, theme tokens, fonts), trimmed to this module.
- A new home page for the standalone project.

Out:

- Pilar 1 (leads, recontacto, propensity model), marketing, Publicidad IA,
  `instrumentation.ts`, `.data/`, `public/ads/`, `Imagenes de publicidad/`.
- `.env.local` and any secret value.
- Creating the GitHub repository and pushing (user decision, not part of this work).

## Constraints

- The source repo `C:\dev\gw-g4-demo` is read-only for this work: copy, never move or edit.
- Fresh git history in the new repo (no history import).
- Conventional Commits, no AI attribution lines.
- UI copy stays in Spanish, as in the source app. Docs and code comments in English.
- TDD: Mode off. Source: the source project has no test runner. Runner: none.
  Checks are `pnpm typecheck`, `pnpm lint`, `pnpm build` and a smoke request per route.
- Delivery strategy: `single-pr` equivalent. This is the initial import of a new
  repository, so all commits land on `main`; there is no base to open a PR against.

## Tasks

- [x] T1 — Scaffold and shell. Root configs, `package.json` renamed to
  `roleplay-win-ia`, layout, fonts, theme, trimmed sidebar and nav, new home page.
  Route: delegated writer (2+ non-trivial files).
- [x] T2 — Module code. Pages, API routes, components, `lib/` and mock data for calls,
  trainer and coaching. Remove or retarget links that pointed to excluded pillars
  (`/leads/*`). Route: delegated writer.
- [x] T3 — Docs and onboarding. `README.md` for a new collaborator, `.env.example`
  with variable names only, trainer feature doc carried over.
  Route: delegated writer.
- [x] T4 — Verification. `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm build`,
  smoke request to every page route. Route: writer runs, parent spot-checks.

## Acceptance criteria

- `pnpm install && pnpm build` succeeds in `C:\dev\roleplay-win-ia` with no reference
  to excluded pillars.
- No internal link points to a route that does not exist in the new project.
- No `.env*` file with values, no `.data/`, no ads assets in the repo.
- A new collaborator can run the project from the README alone.

## Progress and evidence

- T1 done in `59e6fbc` (chore: scaffold standalone project and app shell). Nav trimmed
  to Inicio, "Cómo llamar mejor" (calls, insights, trainer) and "Coaching"; sidebar
  product name "Roleplay WIN IA"; new home page; `.gitignore` re-includes
  `.env.example`; only `public/brand/win-logo.png` is referenced, so only it was copied.
- T2 done in `72ee41c` (feat: import call analysis, voice trainer and coaching modules).
  Files selected by walking the import graph from the included pages, API routes and
  `scripts/setup-voice-agents.ts`; no orphan files remain. Pruned `TierBadge` and
  `SegmentChip` (unused) from `components/shared/domain-badges.tsx`, which dropped
  `lib/domain/leads.ts`. `CallActions` keeps only the trainer hand-off; the call detail
  page shows the lead id as plain text.
- T3 done in `33b51bf` (docs: add readme, env example and trainer feature doc).
  `.env.example` lists the 8 variables the code reads via `process.env`, all optional
  for the app; `ELEVENLABS_API_KEY` is required by `pnpm voice:setup`.
- T4 done; lockfile in `00a526a` (chore: add lockfile). Observed:
  - `pnpm install`: exit 0.
  - `pnpm typecheck`: exit 0, no output.
  - `pnpm lint`: exit 0, no findings.
  - `pnpm build`: exit 0, 43 static pages generated. No dependency added or removed
    (`server-only` resolves through Next, as in the source).
  - Smoke on `pnpm start -p 3100` (port 3000 was held by the source demo's own
    `next start`, left untouched): 200 for `/`, `/llamadas`, `/llamadas/insights`,
    `/llamadas/CL-2301`, `/entrenador`, `/entrenador/sesion/per-precio`,
    `/entrenador/reportes/PS-901`, `/coaching`, `/coaching/adv-01`; 404 for `/leads`.
    `POST /api/evaluate` with `{}` returned 400 `invalid_request`. Server stopped; no
    process from this project left running.
  - Greps (excluding `node_modules`, `.next`): no href to `/leads`, `/modelo`,
    `/marketing`; no `lib/ads` import; no `.env.local` file (only textual mentions).

Next step: user decisions below, then create the GitHub repository and push.

## Open items for the user

- GitHub repository: name, owner, and visibility (private recommended: the repo
  carries licensed fonts, WIN brand assets and ElevenLabs agent IDs).
- Whether `lib/voice/agents.generated.json` should stay tracked for the collaborator
  or be regenerated per ElevenLabs account with `pnpm voice:setup`.
