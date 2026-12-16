# Decision Register

## Status legend

- Approved: explicitly agreed with the owner.
- Proposed: selected by the game director and awaiting Phase 1 package approval.
- Deferred: intentionally outside release 1.0.
- Rejected: considered and excluded from the approved direction.

## Product decisions

| ID | Status | Decision | Rationale |
| --- | --- | --- | --- |
| D-001 | Approved | Keep the name **School is Cool**. | Preserves project identity and recognizability. |
| D-002 | Approved | Archive the current implementation under `v1/`; build V2 beside it. | Preserves a playable reference and cleanly separates production work. |
| D-003 | Approved | French and English from the first release. | Owner request and appropriate reach for a browser game. |
| D-004 | Approved | No paid assets, services or runtime dependency. | The project must remain free to create, host and play. |
| D-005 | Approved | Quality and fun take priority over quantity and schedule. | Owner explicitly delegated decisions under this priority. |
| D-006 | Proposed | Target general players 8+ with optional mastery. | Supports family-friendly clarity without flattening puzzle depth. |
| D-007 | Superseded by Act I | 36 handcrafted levels in four chapters. | Large enough for a satisfying campaign while preserving authored quality. |
| D-008 | Proposed | Completion plus optional three-bell optimization. | Welcomes casual players and rewards experts without punishment. |

## Creative decisions

| ID | Status | Decision | Rationale |
| --- | --- | --- | --- |
| D-101 | Proposed | Fictional Japanese-inspired winter town with restrained magical ambiguity. | Best unifies school journey, cosy atmosphere and visual variety. |
| D-102 | Proposed | Mika is a gender-neutral mascot defined by hat, backpack and expressive coral scarf. | Strong silhouette and animation personality without dialogue burden. |
| D-103 | Proposed | 24×24 world tiles and focused limited palettes. | Enables readable compact boards and authentic pixel control. |
| D-104 | Proposed | Hybrid asset pipeline using generated concepts plus controlled pixel-art cleanup. | Uses available tools without accepting inconsistent generated art. |
| D-105 | Proposed | Original procedural/tracker-like audio direction. | Avoids licensing and creates a coherent lightweight soundtrack. |

## Gameplay decisions

| ID | Status | Decision | Rationale |
| --- | --- | --- | --- |
| D-201 | Approved | Forced cardinal sliding remains the central rule. | It is the identity and strongest element of V1. |
| D-202 | Proposed | Release mechanics are blockers, packed snow, wind, switches and gates. | Each adds a distinct reasoning pattern and remains solver-compatible. |
| D-203 | Proposed | Hints do not invalidate rewards. | Encourages learning rather than shame or save manipulation. |
| D-204 | Proposed | Public procedural/infinite mode is deferred. | Authored campaign quality must be proven first. |
| D-205 | Proposed | No move penalty for undo or restart. | Removes friction and supports experimentation. |

## Technical decisions

| ID | Status | Decision | Rationale |
| --- | --- | --- | --- |
| D-301 | Proposed | Phaser 4.3, TypeScript and Vite. | Current maintained web-game framework with an efficient static deployment path. |
| D-302 | Proposed | Pure renderer-independent simulation shared with solver. | Prevents rule drift and enables exhaustive testing. |
| D-303 | Proposed | Vitest plus property tests and Playwright browser tests. | Covers algorithms, integrations, real browser flows and screenshots. |
| D-304 | Proposed | Versioned localStorage save, no account or backend. | Fits the data size, privacy goal and offline/static architecture. |
| D-305 | Approved | GitHub Pages is the preferred first host, not a reason to reduce quality. | It fits the current static scope; the build remains portable if a verified host constraint appears. |
| D-306 | Proposed | Hybrid Phaser canvas and semantic DOM UI. | Combines game presentation with accessible menus and reliable localization. |
| D-307 | Proposed | Pin Phaser 4.3 after a Milestone 0 compatibility smoke test; downgrade only through a recorded decision if a release-blocking regression is demonstrated. | Phaser 4.3 is current but recent, so evidence must confirm the selected version before vertical-slice production. |

## Deferred features

- Daily puzzles and seed sharing.
- Public endless/procedural mode.
- Level editor.
- Online accounts, cloud saves and leaderboards.
- Achievements and cosmetic unlock systems.
- Additional characters.
- Gamepad support.
- PWA/offline installation beyond ordinary browser caching.

## Rejected for release 1.0

- Angular or another application framework around the game.
- Backend, database, authentication or analytics.
- Teleporters, keys, moving enemies, pushable snowballs, breakable ice and inventory.
- Large grids used as the main difficulty lever.
- Emoji or generic generated assets in the production game.
- Automatic public deployment before owner approval.

## Open validation questions

These do not require owner input before Phase 2 but must be answered by the vertical slice:

- Does 24×24 provide enough expressive detail for Mika at the chosen viewport scale?
- Is integer-only zoom acceptable across common portrait devices, or should selected layouts use controlled fractional canvas scaling with high-DPI rendering?
- Does procedural synthesis sound consistent enough across the supported browsers, or should final tracks be pre-rendered?
- Are wind tiles understandable without tutorial text after one guided example?
- Is the three-bell threshold `optimal + 2` appropriately motivating across the full difficulty curve?

## Phase 2 authorization and implementation · 2026-12-15

The owner authorized multi-agent implementation and a local Chrome preview. Public deployment and merging into main remain separate decisions. The earlier proposed entries document the planning phase. The production choices below resolve the implementation questions.

- Vite, strict TypeScript and Phaser 4.3.0 passed the browser campaign runs. Phaser owns one canvas. Menus and controls use native HTML. Tiles are 24 px, with 40 px character frames to leave room for motion. Scaling snaps to integers when the difference is small, with nearest-neighbour fractional fitting elsewhere.
- The internal seeded sketch tool assisted level composition. The campaign uses a fixed, curated list of 36 boards with a unique shortest route per board. Nothing generates levels in the player.
- Three bells require an optimal route, two allow one or two extra moves, and one always rewards completion, as specified in GAME_DESIGN. The earlier question suggesting three bells for two extra moves is superseded.
- All audio uses local Web Audio synthesis. Real-device listening and human playtesting of the difficulty curve are still recommended before release.
- A versioned local save keeps a backup and validates moves by replay. When an old tab tries to overwrite a more recent save, it reloads the latest session. Only the last unfinished position is resumable.
- CI runs verification. Public Pages delivery requires a manual dispatch from main with explicit release approval. Opening a pull request does not deploy the game.

## Act I expansion · 2026-12-16

- Retain the 36 strategic layouts and insert 40 new ones. Chapters now contain 16, 18, 20 and 22 boards. The chapter catalogue drives the map, music and endings. Every puzzle has a permanent save key.
- Ease the route when teaching a new mechanic. Weight novelty for four encounters and count recoverable detours. Keep every obstacle accountable by solving after removal.
- Use four bilingual settings tabs. Returning to the menu stays in the pause controls. Keep irreversible actions behind confirmation.
- Keep the village on one board per level through level 76. The [design for levels 77–224](CAMPAGNE.md) records future story stops, transport, biomes and transitions. Those stages need prototypes and playtesting before implementation.

## Act II · 2026-12-16

- Add 74 fixed journeys across four chapters. Use exactly two boards per journey. The first ends at a bus, the second ends at school. Keep one score per journey and pause time while the boards slide. Reduced motion skips the transition.
- Retain the saved sequence of directions. Replay it across the bus to restore progress and rebuild undo history for the active board. Continuing after the previous finale opens level 77.
- Touch movement uses swipes exclusively. Remove the directional buttons and their preference. Keep keyboard input on desktop. Existing saves retain progress, records and all other settings.
- Silence automated browser runs at the audio output of the test context. Keep the user's volume, mute preference and system controls intact.
- Three-board itineraries and cross-board dependencies remain in the [Act III plan](CAMPAGNE.md).
