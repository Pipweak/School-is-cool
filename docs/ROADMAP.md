# Phase 2 Roadmap

The [campaign plan](CAMPAGNE.md) covers the expansion beyond the initial 36 boards. Act I now spans 76 single-board levels. Act II adds 74 two-board journeys from level 77 to 150. Three-board journeys are planned from 151. The milestones below record the original production sequence.

## Delivery principle

Production proceeds through reviewable increments. No large content batch starts before the vertical slice proves the final-quality gameplay, rendering, UI and audio pipeline.

The roadmap has six milestones. A milestone closes only when its gate passes; a successful build alone is insufficient.

## Milestone 0 — Repository and contracts

Deliverables:

- move the untouched original implementation to `v1/index.html`;
- create `v2/` with pinned TypeScript, Phaser 4.3 and Vite dependencies;
- add formatting, linting, type checking and test commands;
- establish the source layout and dependency boundaries;
- define level, simulation, presentation-event, save and localization schemas;
- configure continuous integration without public deployment;
- add a minimal GitHub Pages production workflow, disabled or approval-gated;
- install and read the official Phaser 4 skills during Phase 2 before engine work.

Gate:

- V1 runs from `/v1/` without functional change;
- empty V2 shell builds and loads at the repository base path;
- core contracts are reviewed before parallel implementation;
- lint, typecheck and seed tests pass.

## Milestone 1 — Deterministic playable foundation

Deliverables:

- pure movement simulation for ice, blockers and goal;
- immutable puzzle state and move history;
- BFS solver and reference route replay;
- authored-level validation;
- input command router;
- basic Phaser gameplay scene using temporary developer art;
- restart, undo and win state;
- unit and property-test foundation.

Gate:

- all core transitions pass tests;
- solver and gameplay share one movement function;
- a small set of test puzzles plays correctly with keyboard and swipe;
- rapid input, restart and undo cannot corrupt state;
- no production asset work has been scaled up yet.

## Milestone 2 — Final-quality vertical slice

Scope: six representative levels, including tutorial play, one snow-tile puzzle and one combination puzzle.

Deliverables:

- approved Mika sprite and core animation set;
- one final-quality residential winter environment;
- finished title, menu, gameplay HUD, pause/settings and result flow;
- French and English;
- responsive desktop, landscape mobile and portrait mobile layouts;
- representative original music, ambience and effects;
- hints, records, bells and persistence;
- reduced-motion mode;
- browser tests and screenshot review.

Gate:

- the slice looks and feels close to the intended release, not like a prototype;
- movement is responsive and deterministic at varying frame rates;
- art is readable at native size and supported scaling modes;
- a complete six-level session works after reload;
- owner receives playable instructions and actual screenshots for review;
- identified critical visual or game-feel issues are resolved before content expansion.

## Milestone 3 — Mechanics and campaign production

Deliverables:

- wind, switches and gates in simulation, solver and rendering;
- all 36 level data files and solver-derived metrics;
- four chapter environments and transitions;
- chapter map and progression;
- complete tutorial cues;
- internal seeded candidate generator if useful for designer exploration;
- full level validation and balance passes.

Gate:

- every level is solvable and has a verified optimal count;
- every mechanic has unit, integration and browser coverage;
- no two adjacent levels teach the same strategic idea without intent;
- campaign can be completed from a clean save.

## Milestone 4 — Complete content and presentation

Deliverables:

- final production sprite sheets and atlases;
- complete Mika reactions and chapter decorations;
- all music, ambience, effects and volume behaviour;
- campaign ending, credits and licences;
- save migrations, corruption recovery and reset flows;
- accessibility polish;
- removal of temporary assets and debug UI.

Gate:

- asset inventory is complete;
- no unknown or incompatible licence remains;
- no placeholder is visible in the player build;
- both languages fit all supported layouts;
- audio lifecycle survives repeated pause, tab switch and scene transition.

## Milestone 5 — Hardening and independent review

Deliverables:

- complete Chromium, Firefox and WebKit automated runs where supported;
- desktop and mobile-emulation visual matrix;
- long-session and repeated-scene tests;
- performance and bundle measurements;
- independent code review;
- independent game/visual critique;
- defect triage and repair;
- documentation and clean-checkout verification.

Gate:

- all release-blocking acceptance criteria pass;
- no open critical or high defect;
- medium defects have an explicit disposition;
- production build and preview succeed from a clean install;
- test evidence and limitations are documented honestly.

## Milestone 6 — Release candidate and Pages publication

Deliverables:

- tagged release candidate;
- deployable Pages artifact containing V2 root and V1 archive;
- final screenshots and report;
- owner approval request;
- production deployment only after explicit authorization;
- smoke test of the public URL after deployment.

Gate:

- owner authorizes public deployment;
- public V2 loads at the repository Pages root;
- public V1 loads at `/v1/`;
- asset paths, persistence and refresh behaviour work from the deployed subpath;
- release report records test results and known limitations.

## Change control

New mechanics or modes proposed during Phase 2 enter a future-work list unless they replace an inferior scoped feature at equal or lower risk. The game director may remove low-value decorative work to protect game feel, puzzle quality and release reliability.
