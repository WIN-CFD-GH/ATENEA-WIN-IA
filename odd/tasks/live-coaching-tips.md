# Feature: Live coaching tips in the voice trainer

Locator: `odd/tasks/live-coaching-tips.md` · Engram mirror: `odd/live-coaching-tips/tasks` (project `gw-g4-demo`)

## Objective

During a voice practice call, show the advisor real-time tips and a suggested line for what to say next, updated after each prospect turn.

## Problem / Why

Demo feedback (2026-10-21): stakeholders want the simulator to coach in real time, not only score after the call. The project doc leaves real-time assist on live calls as a future phase; showing it inside the simulator demonstrates that phase safely and lets us compare scores with and without tips.

## Approach

"Select, don't generate": OpenAI Decisions (`POST /v1/decisions`, model `gpt-6-luna`, typed answers with probabilities, input-token pricing only) classifies the live situation in one request with parallel questions (active objection, call stage, missing rubric steps, prospect interest). Code maps the answers to an approved WIN playbook card (tip + suggested line) tied to the shared RUBRIC. No free-form generation, so no invented prices or promises.

Chosen over TypeSafe Jev (same concept) because the user already has an OpenAI Platform key (`OPENAI_API_KEY`); Decisions is not available through OpenRouter (verified: OpenRouter only lists `openai/gpt-6-luna` as a chat model).

## Scope

- Server: `/api/coach` route calling Decisions with the recent transcript plus the persona's public context only (never hidden info).
- Playbook: WIN cards keyed by objection and stage, linked to rubric criteria.
- UI: "Modo coaching" toggle and a tip panel in the live session; latency badge; graceful degradation.
- Report: mark sessions practiced with coaching.

## Constraints

- Key stays server-side; never read or print `.env.local`.
- UI copy in Spanish; code in English.
- Tips must arrive while the prospect is still speaking (target under ~1.5 s end-to-end; measure).
- Out of scope: real calls, LLM personalization of the suggested line (possible follow-up).

## TDD

Mode: off (source: no project/session configuration). Checks: `pnpm lint`, `pnpm build`, smoke `POST /api/coach` (status codes + measured latency).

## Tasks

- [x] C1 Decisions client + `/api/coach` route + playbook (server). Route: delegated (writer trigger: 2+ non-trivial files).
- [x] C2 Live tip panel with "Modo coaching" toggle in the voice session, report marker. Route: delegated (same writer).
- [x] C3 Verification: lint, build, smoke and latency measurement; RDD assess. Route: inline.
- [x] C4 Adaptive suggested line (user-approved scope addition): stream an LLM rewrite of the chosen card's line via OpenRouter (`/api/coach/line`), base line stays on failure. Route: delegated (same writer).

## Acceptance criteria

- After each prospect turn, the panel shows the matching playbook card within the measured latency, without blocking the call.
- Missing key or upstream failure shows a quiet "coaching no disponible" state; the call keeps working.
- `pnpm lint` and `pnpm build` pass.

## Progress / Evidence

- 2026-10-21: Decisions API verified from the official guide (endpoint, `gpt-6-luna`, choice/predicate/score questions, SDK `client.decisions.create` in `openai` ≥ 7.30.0; latest 7.41.0). OpenRouter check: not available there.
- 2026-10-21 C1 done — commit `e899925` (`openai@7.41.0` pinned; SDK types include `client.decisions.create`). 28 playbook cards (8 objections × first/insist, 5 stages, 5 rubric gaps, 2 interest). One Decisions request, 9 questions. `tsc --noEmit` and `pnpm lint` clean. Smoke `POST /api/coach` (dev server, 3 runs each, server-measured Decisions latency): price objection → `obj-precio` + `gap-descubrimiento`, 367/441/1186 ms (min/median/max; first run includes cold client); Movistar → `obj-competidor`, 331/373/461 ms. Bad body, bad JSON, unknown persona, 41 turns → 400. Note: pnpm added `openai@7.41.0` to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.
- 2026-10-21 C2 done — commit `9f11244`. `CoachPanel` (top of the right column, beside the transcript; under it below 1100 px) with "Modo coaching" switch (default on, localStorage via `useSyncExternalStore`, try/catch + in-memory fallback), primary/secondary cards, objection/stage chips, interest meter, "Decisions · N ms" badge. `useLiveCoach`: trigger on each prospect message, 300 ms debounce, AbortController + sequence id, sticky "no disponible" on 503, quiet note on 502. Report chip "Practicado con coaching · N tips" / "Practicado sin coaching" (N = distinct primary cards shown). Live checklist untouched. README "Coaching en vivo" section. `tsc --noEmit` + `pnpm lint` clean; `/entrenador/sesion/per-precio` renders 200 with the panel. Not verified: a real voice call end to end (no call started).
- 2026-10-21 C4 done — commit `4c93bba`. `POST /api/coach/line` streams `text/plain` from OpenRouter (`stream: true`, `max_tokens` 80, temperature 0.5, reasoning off, 3 s deadline combined with `request.signal`); card and persona looked up server-side (public fields only), catalog facts from `lib/mock/catalog.ts` passed explicitly; truncation (`finish_reason: length`) or mid-stream failure errors the stream so the client keeps the playbook line. Client `useAdaptedLine`: new tip → stream, abort on newer tip/coaching off/call end, sequence id, base line until first token, "Adaptada a la conversación" label. Model choice (browser-measured via the route on the dev server, ms): `openai/gpt-5.4-nano` (effort `none`) TTFT 716/811/1897 precio (cold first run), 700/847/1040 competidor; `google/gemini-3.5-flash-lite` (effort `minimal`) TTFT 889/989/1026 precio, 1026/1090/1184 competidor → default nano, `COACH_LINE_MODEL` override. Final prompt, nano, 3 runs: precio TTFT 639/896/1030, total 1020/1080/1206; competidor TTFT 656/679/679, total 948/997/997 (+1 transient 502 in that batch; 5 more runs all OK, TTFT 640/729/1201). Bad body, unknown card, unknown persona → 400. `tsc --noEmit` + `pnpm lint` clean.

- 2026-10-21 C3 done: `pnpm lint` pass, `pnpm build` pass (`/api/coach`, `/api/coach/line` dynamic). RDD over b126c50..5aaa469 (26 files, 2051 lines, medium, consent granted per session authorization): lens `review-reliability` approved, acknowledged, burned (lineage review-0c542f8b7dfb14df). Advisory: R3-readme-filler-mismatch fixed in this commit; follow-ups: unit tests for `lib/coach/{select,validate,client,line}.ts` and `signalsFromAnswers`; evaluator `reasoning` + `require_parameters` may reject an override model without reasoning-capable providers (default model verified working); LiveKit signal log level not restored to its previous value. Not tested: a real voice call with coaching on.

## Next step

User voice test with "Modo coaching" on; then follow-ups above if wanted.
