# Technical Design

## Recommendation

Build V2 as a static **Phaser 4.3 + TypeScript + Vite** application with a renderer-independent puzzle core. Use Vitest for unit and property tests and Playwright for end-to-end, cross-browser and visual checks.

Versions are pinned in the lockfile during Phase 2. Upgrades occur deliberately after tests, not through floating production dependencies.

## Technology comparison

| Option | Strengths | Costs and risks | Decision |
| --- | --- | --- | --- |
| Phaser 4.3 | Complete web-game framework; scenes, input, audio, tweens, assets, tilemaps and pixel scaling; MIT; current maintained line. | Larger than a renderer; Phaser 4 is newer than Phaser 3 and requires version-specific discipline. | **Selected.** Best quality-to-effort ratio for a polished browser game. |
| PixiJS 8 | Excellent focused 2D renderer; WebGL production path; flexible and fast. | Requires us to build scene lifecycle, audio integration, animation conventions and more game infrastructure. | Rejected for V2 because control does not justify extra systems. |
| Raw Canvas | Minimal dependencies and maximum control. | Reinvents asset loading, batching, scene management, input abstraction, audio lifecycle and tooling. | Rejected as unnecessary engineering risk. |
| Godot Web | Strong editor and full engine workflow. | Heavier export, web-specific constraints and less direct browser/DOM integration for this small static game. | Rejected for this web-first repository. |

Phaser's official documentation currently identifies 4.3 as the active release and provides pixel-art scale handling. Vite officially supports GitHub Pages builds when the repository base path and Actions workflow are configured correctly.

## Architectural rule

The puzzle simulation must not import Phaser, touch the DOM, read time, use random global state or perform storage I/O. Phaser presents events emitted by the application layer; it never decides gameplay results.

```text
Input adapters
     ↓
Application controller ───── Persistence / localization / audio ports
     ↓
Pure puzzle core ─────────── Solver and validator
     ↓
Presentation events
     ↓
Phaser scenes, animation and DOM menus
```

## Proposed source layout

```text
v1/
  index.html
v2/
  package.json
  src/
    core/          # Rules, state, transitions, undo, scoring
    solver/        # BFS, analysis, validation and authoring diagnostics
    levels/        # Versioned authored data and schemas
    app/           # Use cases, session state and scene-independent orchestration
    game/          # Phaser bootstrap, scenes, renderers and effects
    input/         # Keyboard, pointer, swipe and virtual controls
    audio/         # Audio service and synthesis/sequencing
    ui/            # DOM shell, menus, HUD and accessibility
    i18n/          # Typed French and English resources
    persistence/   # Versioned local save adapter
    assets/        # Manifests and generated atlas metadata
  tests/
    unit/
    property/
    integration/
    e2e/
  public/
docs/
.github/workflows/
```

The final build artifact places V2 at the site root and copies V1 to `dist/v1/`.

## Core types

The final names may evolve, but these contracts must remain conceptually stable:

```ts
type Direction = 'up' | 'down' | 'left' | 'right';
type Position = Readonly<{ x: number; y: number }>;

interface PuzzleState {
  readonly player: Position;
  readonly gateBits: number;
  readonly status: 'playing' | 'won';
}

interface MoveResult {
  readonly accepted: boolean;
  readonly state: PuzzleState;
  readonly traversed: readonly Position[];
  readonly events: readonly SimulationEvent[];
  readonly stopReason: StopReason;
}
```

Levels are validated at runtime before play and exhaustively during tests/build. Invalid shipped content fails the build.

## State ownership

- `core`: authoritative puzzle state and history.
- `app`: current level, progression intent, pause state and command serialization.
- Phaser scenes: visual objects only, recreated from app state when needed.
- DOM UI: menu focus and transient form state.
- persistence: serialized player preferences and records only.

Commands run through a small explicit state machine: boot, title, map, preparing-level, playing, presenting-move, paused, result and transition. Restart, undo, hint and navigation have defined behaviour in every state.

## Rendering and responsive layout

- Phaser WebGL renderer as the production default; Canvas fallback only if the required feature set passes tests.
- `pixelArt: true`, nearest-neighbour textures and pixel-aligned transforms.
- Fixed logical art grid with responsive landscape/portrait composition.
- Integer zoom where practical, following Phaser's scale manager; safe decorative margins otherwise.
- No physics engine. Tile movement uses the deterministic core.
- Texture atlases per chapter, lazy-loaded before entering the chapter.
- Rendering loop pauses or sleeps when hidden or in nonanimated menus.

## UI strategy

Use a hybrid shell:

- Phaser canvas for the world, character, in-world HUD effects and transitions.
- Semantic HTML/CSS for title, settings, credits and navigation-heavy overlays.

This improves keyboard focus, localization, touch controls and accessibility without making the experience resemble a generic application. A shared token file controls palette, spacing and pixel borders across canvas and DOM.

## Input architecture

All devices emit the same high-level commands. The input router:

- prevents browser defaults only for recognized gameplay gestures;
- ignores key repeat unless deliberately enabled;
- resolves simultaneous/opposite input deterministically;
- buffers at most one movement command;
- clears buffers on pause, restart, victory, visibility loss and scene transition;
- allows menu focus to own keys while overlays are open.

## Audio architecture

An `AudioService` owns master, music, effects and ambience buses. Phaser audio or Web Audio remains behind this interface. Audio context activation occurs after an explicit user interaction. Scene shutdown cancels scheduled nodes and fades persistent music through a single music controller.

## Localization

- Typed message keys with complete `fr` and `en` dictionaries.
- No user-facing string embedded in gameplay code.
- Locale selected from saved preference, then browser suggestion, then English fallback.
- Variable interpolation is controlled and tested.
- Missing translation keys fail CI.

## Persistence

Use `localStorage` behind a defensive adapter because data is small and fully local.

Save envelope:

```ts
interface SaveEnvelope {
  readonly version: number;
  readonly updatedAt: string;
  readonly settings: SettingsData;
  readonly progress: ProgressData;
}
```

Requirements:

- schema version and migration functions;
- validation before use;
- safe defaults for missing or blocked storage;
- corrupted-data quarantine and user-visible recovery option;
- atomic replacement of the single save envelope;
- reset progression separate from reset settings;
- no personal data or telemetry.

## Hosting and GitHub Pages

The game remains a provider-neutral static site. Vite builds V2 to `dist/`; the build copies `v1/` to `dist/v1/`. The same artifact can be served by any ordinary static host.

GitHub Pages is the preferred first target because it is free, already connected to the repository and supports custom Actions builds. It must not reduce product quality. If a verified Pages constraint blocks an approved requirement, the team will retain the static artifact and recommend another free or owner-approved host rather than weaken the game.

The project repository base is configured for `/School-is-cool/` or injected by the deployment environment. Internal asset paths use Vite's base URL rather than absolute root paths. No client-side history routing is required; scene navigation stays inside the single page.

Public deployment occurs only after explicit owner authorization. Pull requests and branch previews may build artifacts without deploying to the production Pages environment.

Release 1.0 deliberately requires no backend, server rendering, database, authentication, custom response headers or multithreaded web runtime. Those are architecture choices for a small reliable game, not compromises imposed by Pages.

## Engineering tooling

- TypeScript strict mode;
- ESLint and Prettier;
- Vitest with V8 coverage;
- property-based tests for simulation invariants;
- Playwright projects for Chromium, Firefox, WebKit and representative mobile emulation;
- JSON/schema validation for levels and translations;
- production build size report;
- GitHub Actions for checks and an approval-gated Pages deployment.

Required developer commands:

```text
npm install
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
npm run preview
```

## Performance budgets

- Stable 60 FPS during normal play on a representative mid-range mobile profile and ordinary desktop hardware.
- No simulation dependency on frame rate.
- Initial compressed transfer target below 8 MB; preferred below 5 MB.
- Interactive title target under 3 seconds on a controlled fast-4G desktop profile after cold load.
- Normal solver hint under 16 ms at the 95th percentile for shipped levels on development reference hardware.
- Full validation of all shipped levels under 1 second in the Node test environment.
- No sustained growth above 10 MB after ten complete level enter/exit cycles once garbage collection settles.
- Hidden or paused game performs no continuous decorative animation work.

Measurements must identify hardware, browser, build mode and method. Targets may be revised only with a recorded reason and owner-visible trade-off.

## Technical sources

- [Phaser 4.3 release and licence](https://phaser.io/download)
- [Phaser scale manager and pixel-art scaling](https://phaser.io/oss/docs/phaser/concepts/scale-manager)
- [Phaser scene lifecycle](https://www.phaser.io/oss/docs/phaser/concepts/scenes)
- [PixiJS 8 guide](https://pixijs.com/8.x/guides/)
- [Godot web export limitations](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- [Vite GitHub Pages deployment](https://vite.dev/guide/static-deploy)
- [Playwright browser support](https://playwright.dev/docs/browsers)
- [Vitest coverage](https://vitest.dev/guide/coverage)

