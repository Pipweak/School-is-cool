# Phase 2 Agent Coordination

## Operating model

The environment supports four simultaneous agent slots including the lead. Phase 2 therefore uses focused waves with the lead orchestrator plus at most three specialists. Ten fictional agents will not be launched at once. Roles rotate between waves so implementation, integration and independent review remain controlled.

The lead game director and software architect always owns:

- the approved specification;
- shared contracts and architecture;
- task decomposition and file ownership;
- integration and conflict resolution;
- final technical and creative judgment;
- complete test execution and release reporting.

## Rules before delegation

Before an agent edits code, the lead provides:

- milestone and acceptance target;
- exact file ownership;
- interfaces it may consume or change;
- prohibited overlap;
- required tests and evidence;
- expected handoff format.

Shared contracts are changed by the lead or through explicit coordination. Agents must not independently duplicate movement rules or create competing global state.

## Wave 0 — Foundation

Active roles:

1. Lead architect: repository, toolchain, contracts and integration.
2. Core/solver engineer: pure simulation, BFS, validation and tests.
3. Rendering engineer: Phaser bootstrap, scale strategy and presentation-event adapter.
4. UX engineer: DOM shell, localization, input and persistence contracts.

Primary ownership:

- Core engineer: `v2/src/core`, `v2/src/solver`, related tests.
- Rendering engineer: `v2/src/game`, rendering tests and developer assets.
- UX engineer: `v2/src/ui`, `input`, `i18n`, `persistence`.
- Lead: configuration, shared `app` contracts, CI and integration.

No agent edits another role's directory without a coordinated handoff.

## Wave 1 — Vertical slice

Active roles:

1. Lead game director/integrator.
2. Art and animation specialist: palette, Mika, environment and atlas pipeline.
3. Game-feel/audio specialist: motion timing, particles, camera feedback and procedural audio.
4. Level/UX specialist: six slice levels, tutorials, HUD and responsive flows.

The lead integrates assets and ensures presentation consumes core events rather than implementing rules.

Vertical-slice review occurs before Wave 2. Major visual or feel problems are fixed at this stage rather than hidden under more content.

## Wave 2 — Mechanics and campaign

Active roles:

1. Lead architect and integrator.
2. Puzzle engineer: snow, wind, switch/gate state, solver and property tests.
3. Level designer: 36-level campaign data, metrics and balance notes.
4. Content artist: chapter tiles, animations, UI assets and inventory.

The puzzle engineer owns mechanic code; the level designer owns level data. This prevents level-specific exceptions from entering the simulation.

## Wave 3 — Systems completion

Active roles:

1. Lead integrator.
2. UI/accessibility engineer: complete flows, focus, language and responsive polish.
3. Audio/game-feel engineer: final soundtrack, effects and lifecycle.
4. QA automation engineer: E2E matrix, console monitoring, visual baselines and performance harness.

## Wave 4 — Independent review

Review roles must be different from the relevant implementers when possible:

1. Lead triage and fixes.
2. Independent code reviewer: architecture, correctness, lifecycle, maintainability and security/privacy.
3. Independent game critic: first-run experience, puzzle pacing, visual clarity, charm and frustration.
4. QA specialist: adversarial browser, mobile, save corruption and long-session testing.

Review agents report findings with severity and evidence. They do not silently broaden scope. The lead fixes release blockers and records deferred items.

## Integration protocol

Each contribution must include:

- changed files and contract impact;
- tests added and commands executed;
- known limitations;
- screenshots or recordings when visual behaviour changed;
- asset source/licence changes;
- follow-up risks.

The lead reviews diffs, runs focused tests, integrates and then runs the full milestone suite. A passing agent-local test does not mean the feature is accepted.

## Conflict avoidance

- File ownership is declared per task.
- Level data and engine code are separate.
- Generated atlases have a single pipeline owner.
- Translation catalogues have one coordinator per wave.
- Shared configuration changes are serialized through the lead.
- Review agents do not refactor unrelated code while reporting defects.

## Completion rule

Agents may finish tasks; only the lead can close a milestone or declare the project complete. Final completion requires the acceptance checklist, independent reviews, actual browser interaction, visual inspection and an honest evidence report.

