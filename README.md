# Roleplay WIN IA

Web app for WIN Internet sales teams to analyze sales calls with AI and to practice them
through voice roleplay with simulated customers. Real calls and practice sessions are
scored with the same commercial rubric, so practice results are comparable with real
performance.

All data is **simulated**: there is no database, no authentication and no real customer
data. The pages run on static mock data in `lib/mock/`. Optional server integrations make
the trainer live: ElevenLabs voice practice, a shared AI evaluator (OpenRouter) and live
coaching tips (OpenAI Decisions).

This project was extracted from a larger multi-module demo and now stands on its own.

## Modules and routes

UI copy is in Spanish.

| Route | Module | What it does |
| --- | --- | --- |
| `/` | Inicio | Entry point with a card per module. |
| `/llamadas` | Análisis de llamadas | List of analyzed sales calls with their rubric score. |
| `/llamadas/[id]` | Análisis de llamadas | One call: transcript, rubric criterion by criterion with quoted evidence, outcome, objections. **Analizar con IA** scores the call live. |
| `/llamadas/insights` | Insights de llamadas | Team-level patterns: loss reasons and when they happen, objections, what top advisors do differently, typification agreement. **Analizar transcripción** scores any pasted transcript (`Asesor:` / `Cliente:` lines). |
| `/entrenador` | Simulador de práctica | Personas to practice with, scenario generator (also reachable from a call with `?desde=<callId>`), recent sessions. |
| `/entrenador/sesion/[personaId]` | Simulador de práctica | Live voice practice with one persona, with the optional **Modo coaching** panel. |
| `/entrenador/reportes/[sessionId]` | Simulador de práctica | Practice report scored with the shared rubric. |
| `/coaching` | Vista supervisor | Team leaderboard, real vs. practice trend, skill heatmap, suggested practice assignments. |
| `/coaching/[advisorId]` | Vista supervisor | One advisor: real vs. practice trend, strengths and gaps per criterion, assigned practice, recent calls. |

API routes (server-only, keys never reach the browser):

| Endpoint | Purpose | Needs |
| --- | --- | --- |
| `POST /api/evaluate` | Shared AI evaluator for real calls and practice sessions. | `OPENROUTER_API_KEY` |
| `POST /api/coach` | Live coaching tip for the current practice turn. | `OPENAI_API_KEY` |
| `POST /api/coach/line` | Streams the playbook line rewritten with the prospect's words. | `OPENROUTER_API_KEY` |
| `GET /api/voice/token` | One-time WebRTC conversation token for an allowlisted agent. | `ELEVENLABS_API_KEY` |
| `GET /api/voice/conversations/[id]` | ElevenLabs post-call analysis for the practice report. | `ELEVENLABS_API_KEY` |

When a key is missing, the endpoint answers `503` with an `*_unavailable` /
`voice_not_configured` error and the UI shows the feature as unavailable; the rest of the
app keeps working.

## Requirements

- Node.js **26 or later** (`engines.node` is `>=26`).
- pnpm **11.11.0** (pinned in `packageManager`).

## Setup

```bash
pnpm install
cp .env.example .env.local   # then fill in the keys you have
```

`.env.local` is gitignored; never commit it. Every variable is optional — see the
comments in `.env.example`:

| Variable | Used by | Default when empty |
| --- | --- | --- |
| `ELEVENLABS_API_KEY` | Voice practice, `pnpm voice:setup` (required by the script) | Voice disabled |
| `OPENAI_API_KEY` | Live coaching (`/api/coach`) | Coaching disabled |
| `OPENROUTER_API_KEY` | Evaluator (`/api/evaluate`), adaptive line (`/api/coach/line`) | Both disabled |
| `OPENROUTER_MODEL` | Evaluator model | `google/gemini-3.7-flash` |
| `OPENROUTER_REASONING_EFFORT` | Evaluator reasoning effort | `low` |
| `COACH_LINE_MODEL` | Adaptive line model | `openai/gpt-5.4-nano` |
| `VOICE_AGENT_LLM` | `pnpm voice:setup` only | `gemini-3.8-flash` |
| `VOICE_AGENT_REASONING` | `pnpm voice:setup` only | `low` |

## Run

```bash
pnpm dev                    # http://localhost:3000
```

For rehearsals and presentations prefer production mode: it is faster and skips the dev
overlay, which surfaces LiveKit's harmless "error reading from signal stream" log when a
call ends.

```bash
pnpm build && pnpm start
```

## Voice agents

The live session (`/entrenador/sesion/[personaId]`) is a real voice call: the advisor
speaks into the microphone and an ElevenLabs Agent plays the persona in Peruvian Spanish.
Without voice, the session page explains why and links to a seeded practice report.

1. Put an ElevenLabs API key in `.env.local` as `ELEVENLABS_API_KEY`. Required key
   permissions: **ElevenLabs Agents** (read + write) and **Voices** (read + write, to add
   the Spanish library voices).
2. Run `pnpm voice:setup`. It creates or updates one private agent per persona
   (`gw-g4-prospect-<personaId>`, tag `gw-g4-demo`, language `es`, 5-minute limit,
   `end_call` tool, evaluation criteria and data collection mirroring the rubric) and
   writes the non-secret mapping (agent and voice IDs) to
   `lib/voice/agents.generated.json`. It is idempotent; `pnpm voice:setup --dry-run`
   only shows which voice each persona would get.
3. Run the app, open `/entrenador`, pick a persona and press **Llamar** (allow the mic).

`lib/voice/agents.generated.json` is tracked and holds the agent IDs of the ElevenLabs
account the project was built with. `/api/voice/token` only mints tokens for agents
listed there, so when you use a different ElevenLabs account, run `pnpm voice:setup` to
regenerate the file for that account.

After a call, the report is produced by the first source that answers: the AI evaluator
on the captured transcript, then ElevenLabs' post-call analysis (if it is not ready
within about 60 s it is skipped), then a keyword-based "evaluación preliminar". The report
labels which one produced it.

The ElevenLabs free plan allows roughly 15 agent minutes per month and 4 concurrent
calls; each practice call is capped at 5 minutes, so keep test calls short.

## AI evaluator and live coaching

- **Evaluator** (`lib/evaluator/`): per rubric criterion a 0–100 score, a verbatim quote
  and an improvement suggestion, plus outcome, loss reason, objections, competitor,
  interest level and a summary. Quotes the transcript does not back are dropped. Uses
  OpenRouter's OpenAI-compatible Chat Completions with a strict JSON schema, a 45 s
  deadline and one retry on 429/5xx. `POST /api/evaluate` answers 400 on invalid input,
  503 `evaluator_unavailable` without a key and 502 on upstream failure.
- **Live coaching** (`lib/coach/`): during a voice practice, **Modo coaching** shows what
  to do next after each prospect turn. An AI classifies the situation (OpenAI Decisions)
  and the code picks an approved card from the playbook (`lib/coach/playbook.ts`), so tips
  never invent prices or promotions. Only the persona's public fields are sent. Timeout
  4 s, no retry. An **adaptive suggested line** (`/api/coach/line`) then rewrites the
  card's line with the prospect's own words; the playbook line stays visible if the
  rewrite fails or times out (3 s).

Feature notes for the coaching panel: `odd/tasks/live-coaching-tips.md`.

## Project layout

- `app/` — routes (one folder per module), API routes under `app/api/`, and the shell
  (`layout.tsx`, `globals.css` theme tokens, `fonts/`).
- `components/` — `shell/` (sidebar, top bar), `ui/` primitives, `charts/`
  (hand-written SVG/CSS), and feature components: `calls/`, `trainer/`, `coaching/`,
  `evaluator/`, `shared/`.
- `lib/domain/` — typed domain model and pure rules (rubric, calls, trainer, coaching).
- `lib/mock/` — static, deterministic mock data.
- `lib/evaluator/`, `lib/coach/`, `lib/voice/` — AI evaluator, live coaching and voice
  integrations (server modules import `server-only`).
- `lib/nav/app-nav.ts` — sidebar entries.
- `scripts/setup-voice-agents.ts` — `pnpm voice:setup`.
- `odd/tasks/` — feature documents.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, pnpm. The WIN look
and feel (tokens, Panton Black Caps and MADE Tommy Soft fonts, logo, orange sidebar) comes
from the WIN design system; the fonts in `app/fonts/` and the logo in `public/brand/` are
WIN assets.

## Checks

There is no test runner. Before pushing, run:

```bash
pnpm typecheck
pnpm lint
pnpm build
```
