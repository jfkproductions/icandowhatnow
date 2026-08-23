# Design: Levels 5–7 — "Entering the Real World Again" & Beyond

**Date:** 2026-08-23
**Status:** Approved (all sections reviewed with user)
**Project:** Ikigai & Personality Discovery Game ("i can do what now")

---

## 1. Problem & Goals

The Level 3 "Ikigai Matrix" is a long, card-sorting-heavy level. The user wants the
same question coverage delivered through more intuitive, game-first experiences —
without removing anything that already exists.

Goals:

1. Keep Levels 1–4 exactly as they are (L3 Ikigai Matrix stays untouched).
2. Add three new levels after L4 Arcade Lightning:
   - **Level 5 — "Entering the Real World Again"**: single-player Sims-style 3D world.
   - **Level 6 — "The World Needs You"**: current-affairs mission-matching card game.
   - **Level 7 — "Ikigai Re-Forge"**: AI-council re-audit of the whole ikigai using
     recorded gameplay evidence.
3. Record everything the player does (append-only event log).
4. Level 5 session rules: max 1 hour of play time, quit any time, progress always saved.
5. Real, deterministic coaching value: every gameplay signal feeds back into the
   personality + ikigai profile and ultimately the Synthesis/Purpose Card.

Non-goals: online multiplayer; replacing L3; rewriting existing level components.

## 2. Reference Material

- `C:\2.pvt\AIProjects\open source\r3f-sims-online-final` (wass08) — patterns only:
  drei `CameraControls` follow-cam presets, grid coordinate helpers (`useGrid`),
  room/furniture GLB placement, avatar animation switching. We do NOT copy its
  Mixamo animation assets or socket.io multiplayer server.
- drei docs: https://pmndrs.github.io/drei — `CameraControls`
  (controls/camera-controls), `AccumulativeShadows` (staging/accumulative-shadows),
  plus `Sky`, `Environment`, `Html`.
- CareerSim (ACM CHI '24): LLM-personalized career simulation RPG combining
  generated scenarios with real-world data — validates the AI Game Director model.

## 3. Progression & Structure

```
L1 Story Quest → L2 MBTI → L3 Ikigai Matrix (kept) → L4 Arcade Lightning
→ L5 Entering the Real World Again (NEW)
→ L6 The World Needs You (NEW)
→ L7 Ikigai Re-Forge (NEW)
→ Synthesis (upgraded consumer)
```

- New `GameLevel` union members: `'LEVEL5_SIMS' | 'LEVEL6_WORLD' | 'LEVEL7_REFORGE'`.
- Strict gating in `App.tsx navigateToLevel` and `GameHub`, same pattern as today:
  - `LEVEL5_SIMS` requires `level4Completed`
  - `LEVEL6_WORLD` requires `level5Completed`
  - `LEVEL7_REFORGE` requires `level6Completed`
- Synthesis stays accessible exactly as it is today (permanent profile area); it
  simply renders richer output once L5–L7 data exists. No new lock is introduced.
- `UserGameState` gains `level5Completed?`, `level6Completed?`, `level7Completed?`
  plus data payloads (§8).
- Hub stepper expands 4 → 7 steps; fidelity % recomputed over 7.

## 4. Tech Foundation (approved Approach 1)

- Add dependencies: `@react-three/fiber@^9` (React 19 compatible),
  `@react-three/drei@^10`, `jotai` for local scene state.
- Existing raw-three usage (`Ikigai3DDiagram`, talkinghead vendor) is untouched.
- Visuals per zone: `<Sky>`, `<Environment>`, directional light + shadow camera,
  `AccumulativeShadows` baked once over static ground (cheap at runtime),
  `Html` billboards for interaction prompts.
- Camera: one `CameraControls` ref; smooth `setPosition/setTarget(..., true)`
  transitions between zone presets; follow-cam lerp onto the avatar while walking
  (same technique as reference repo `Experience.jsx`).
- Assets: freely-licensed low-poly GLBs (Kenney/Quaternius-style furniture +
  walk/idle animation rigs). No wass08/Mixamo files copied verbatim.
- Grid movement: port of `useGrid` (world ↔ grid conversion), click-to-walk on
  ground plane via raycast.

## 5. Level 5 — "Entering the Real World Again" (Sims world)

### 5.1 Zones

| Zone | Purpose | Interactions |
|---|---|---|
| Home | Spawn, goal board, Save & Quit | View goals checklist, quit anytime |
| Career Plaza | 5 job stations | Career trials (§5.2) |
| Hobby Park | Hobby discovery | Try activities; Passion meters |
| Community Center | Conflict resolution | 3 escalating NPC encounters (§5.4) |
| News Kiosk | Current affairs | Live headlines + hot jobs (§6) |

### 5.2 Career trials (≥5 required)

- Sources: AI Game Director generates each trial from MBTI type + ikigai tags +
  live market context. Static fallback pack guarantees offline playability.
- Each trial = ~4–6 minute interactive mini-job simulation themed to the career
  (e.g., *Data Analyst*: fix the dashboard under time pressure; *Nurse*: triage).
- Post-trial gut check recorded as `LOVED_IT | IT_IS_FINE | HATED_IT` → feeds
  LOVE / HATE_AVOID evidence with timestamps.

### 5.3 Session rules

- Visible `60:00` countdown starts when the level opens (pauses during AI calls so
  the budget stays fair).
- Auto-save on every recorded action (event log + state payload).
- Quit Anytime from Home or HUD → graceful save-and-exit to hub.
- At 0:00 → auto save-and-exit with summary screen.
- Completion criteria: ≥5 careers tried AND ≥1 hobby adopted AND ≥3 conflicts
  resolved (~50 min comfortable pace). Partial progress is resumable.

### 5.4 Conflict encounters

Three escalating scenarios (peer dispute → team failure → ethical dilemma).
Dialogue-choice trees; each choice maps to a conflict style
(competing / collaborating / compromising / avoiding / accommodating). Style
distribution is stored per encounter. AI Director personalizes stakes/names;
static fallback included.

## 6. AI Game Director (server)

New endpoint `POST /api/sims-director` in `server.ts` using `@google/genai`:

1. **websearch tool** → Gemini Google Search grounding: fetches top news today and
   rising jobs matching the player's profile. Server-side cache ≈30 min.
2. **code interpreter tool** → Gemini Code Execution: computes personalized scenario
   parameters (difficulty curves, salary outcomes, conflict stakes) from actual tag
   data instead of hardcoded tables.
3. **file read** = saved profile: client posts `sanitizeGameStateForServer(state)`
   (existing helper); director prompt includes MBTI, ikigai tags, dealbreakers,
   prior-level evidence.
4. Output: strict JSON contracts validated server-side before returning
   (`CareerTrialScenario`, `ConflictScenario`, `{headlines[], hotJobs[]}`).
   Invalid JSON → retry once → static fallback.

Client service `src/services/simsDirector.ts` wraps calls with ~20 s timeout and
falls back to `src/data/simsFallbackScenarios.ts`.

## 7. Recording System

`src/services/eventRecorder.ts`:

- Append-only log in localStorage key `ICDW_EVENT_LOG_V1`; entries
  `{ts, level, type, payload}`.
- Event types include: `zone_entered`, `career_trial_started`,
  `career_trial_completed {careerId, rating, timeSpentMs}`,
  `hobby_played {hobbyId}`, `conflict_resolved {encounterId, style}`,
  `dialogue_choice {nodeId, choiceId}`, `news_reaction {itemId, stance}`,
  `session_started`, `session_ended {reason}`.
- Session record in state: `simsSessionData {startedAt, endedAt, elapsedSeconds,
  careersTried[], hobbyAdopted, conflictStyles[], newsReactions[], quitReason}`.
- Consumers: L7 Re-Forge, Synthesis, optional "Export journey JSON" button on the
  Purpose Card modal.
- Size cap ~2 MB with oldest-event trimming.

## 8. Level 6 & Level 7

**L6 "The World Needs You"** (no 3D; fast to build):
Each session the director produces 6 real-world problem cards derived from live
news/trends matched to the player's tags. Player allocates limited "Impact Hours"
across causes and can reject cards that hit dealbreakers. Output refines
WORLD_NEEDS + HATE_AVOID pillars with evidence; stored in `level6WorldData`.

**L7 "Ikigai Re-Forge":**
Interactive audit built on the existing multi-agent council endpoint pattern.
The council re-tests each pillar using the event log as evidence, then emits
confidence-scored love / don't-love / hate lists plus a refined ikigai nexus,
stored in `level7ReforgeData` and consumed by Synthesis & Purpose Card.

## 9. Architecture

```
src/components/level5/
  Level5SimsWorld.tsx        // shell: timer HUD, goals, save/quit
  SimsExperience.tsx         // <Canvas> root (Sky, lights, shadows, CameraControls)
  zones/HomeZone.tsx | CareerPlaza.tsx | HobbyPark.tsx
    | CommunityCenter.tsx | NewsKiosk.tsx
  PlayerAvatar.tsx           // movement + animations
  usePlayerGrid.ts           // grid helpers (useGrid port)
  CareerTrialModal.tsx | ConflictDialogue.tsx | NewsKioskFeed.tsx | HobbyActivity.tsx
src/components/level6/Level6WorldNeeds.tsx (+ ImpactCard components)
src/components/level7/Level7Reforge.tsx
src/services/eventRecorder.ts
src/services/simsDirector.ts
src/data/simsFallbackScenarios.ts
server.ts                    // += /api/sims-director
```

Type additions in `src/types/index.ts`: `GameLevel` members, `CareerTrial`,
`ConflictScenario`, `NewsItem`, `GameEvent`, `simsSessionData`,
`level6WorldData`, `level7ReforgeData`, completion booleans.
State flow unchanged (`updateState` + localStorage persistence); eventRecorder is
a standalone pub-sub other modules call.

## 10. Error Handling

- Every AI call has a static fallback → fully playable offline; kiosk shows an
  "offline edition" of cached headlines.
- Director timeout ~20 s; session timer pauses during generation.
- localStorage failures (quota/private mode) degrade gracefully: events drop to
  an in-memory ring buffer, game continues.
- R3F lazy-loaded (`React.lazy`) so main bundle size is unaffected until L5 entry.

## 11. Testing & Verification

Repo convention: `*.test.ts` run via tsx; `npm run lint` = `tsc --noEmit`;
`npm run build` for production verification.

- `eventRecorder.test.ts`: append, trim cap, session summarize.
- `simsFallbackScenarios.test.ts`: scenario contract validation (5+ careers,
  3 conflicts, hobby list, kiosk shape).
- `progression.test.ts`: gating logic for levels 5–7.
- `level6Allocation.test.ts`: impact-hours scoring math.
- Manual QA checklist: 60 fps target on mid-range laptop; AccumulativeShadows bake
  once per zone; timer pause/resume correctness; quit-anytime resume flow.

## 12. Implementation Phases

1. Deps + types + gating + hub stepper (7 steps).
2. `eventRecorder` service + tests.
3. `/api/sims-director` endpoint + client service + fallback pack.
4. L5 world shell: Canvas, camera rig, avatar, grid movement, Home zone.
5. Career Plaza trials + rating loop.
6. Hobby Park + Community Center conflicts.
7. News Kiosk (websearch integration).
8. L6 World Needs.
9. L7 Re-Forge + Synthesis/Purpose Card wiring.
10. Full test/lint/build pass + manual QA.
