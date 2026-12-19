# Test Strategy

## Quality model

Testing proves four different things:

1. rules are correct and deterministic;
2. systems integrate without races or lifecycle defects;
3. a player can complete the intended experience on supported browsers and layouts;
4. the game looks, sounds and feels coherent.

No single test layer substitutes for the others. Canvas screenshots do not prove solver correctness; unit tests do not prove visual quality.

## Unit tests

Vitest covers pure and service-level behaviour, including:

- movement in four directions;
- boundaries, blockers and invalid moves;
- stopping on the goal and packed snow;
- wind redirection and cycle detection;
- switch traversal order and gate state;
- move count;
- complete undo snapshots;
- restart and state-machine transitions;
- input buffer rules;
- scoring thresholds;
- progression unlocks;
- localization completeness and interpolation;
- save validation, migrations, blocked storage and corrupted data;
- audio-setting calculations without requiring actual playback.

Core branch coverage target is 95%; overall statement/branch coverage target is 85%. Coverage is a warning signal, not permission to omit behavioural cases.

## Property and model tests

Generated valid boards and states test invariants such as:

- a result is always inside board bounds;
- Mika never finishes inside a closed blocker;
- rejected moves do not change state or count;
- replaying the same state and direction returns the same result;
- undo restores an exactly equal prior logical state;
- a solver route replays to the goal;
- reported optimal solutions have no shorter discovered alternative;
- serialization round-trips valid state;
- wind processing always terminates or returns an explicit invalid-cycle error.

Where feasible, a slower independent reference simulator cross-checks the optimized transition implementation in tests.

## Level validation

Every shipped level is validated on every relevant CI run:

- schema and tile references;
- exactly one start and one goal;
- mechanic link integrity;
- solvability;
- optimal route replay;
- stored optimal count equality;
- no wind loop;
- state-space and solver-time limits;
- quality lint rules such as unused switches or unreachable interactive tiles.

The internal generator, if built, produces thousands of deterministic seeds across mechanic sets. Reports include rejection reasons, maximum explored states, timing percentiles and any replay mismatch. Generator failure never places unvalidated content in the campaign.

## Integration tests

Integration suites verify:

- application command → core transition → presentation event;
- input router ownership between gameplay and menus;
- movement cancellation during restart, undo and navigation;
- solver hints after move, undo and gate changes;
- progression save after result and reload;
- language change across active screens;
- audio bus behaviour across pause and visibility events;
- asset preload failure and retry UI;
- scene creation/destruction without duplicate listeners.

## End-to-end browser tests

Playwright covers Chromium, Firefox and WebKit in supported CI environments plus representative desktop, mobile portrait and mobile landscape projects.

Critical journeys:

- first launch and language selection;
- start campaign and complete tutorial;
- complete multiple levels and unlock progression;
- undo, restart and hint;
- pause and settings changes;
- reload and resume;
- select a completed level and improve a record;
- recover from corrupted save data;
- complete the campaign;
- navigate entirely by keyboard;
- complete levels with swipes in both orientations;
- resize and rotate emulated viewports;
- switch tabs and resume safely.

Each run monitors page errors, console errors, unhandled rejections, failed asset requests and unexpected network calls.

## Required edge cases

- rapid repeated inputs;
- held keys and key repeat;
- opposite directions in the same frame;
- swipe ending outside the canvas;
- input during anticipation, traversal, stop and victory;
- restart or undo during movement and hint presentation;
- pause during audio fade;
- language change while an overlay is open;
- navigation during an asset load;
- resize during movement;
- visibility loss during movement;
- repeated pause/resume and scene enter/exit;
- unavailable storage and quota failure;
- invalid level data in development mode;
- missing audio support or rejected audio-context resume.

## Visual review

Capture actual screenshots from the production build for:

- title and menu;
- each chapter environment;
- tutorial and advanced gameplay;
- each interactive mechanic state;
- hint levels;
- result, settings, map and credits;
- French and English;
- reduced motion;
- desktop 16:9;
- narrow desktop;
- mobile portrait and landscape;
- at least one high-DPI configuration.

Automated screenshot comparison detects regressions in a controlled CI environment. Human review remains mandatory for composition, silhouette, pixel consistency, animation continuity and charm.

Motion review uses short recordings or frame sequences for anticipation, short and long slides, redirection, impact, undo, victory and scene transitions.

## Audio review

Automated tests verify scheduling and settings state. Manual review verifies:

- no sound before user activation;
- no clipping or painful repetition;
- correct music continuity;
- clear distinction between ice, snow, impact and goal;
- effective mute and volume buses;
- no orphan audio after scene destruction or hidden tab;
- acceptable behaviour on Chromium, Firefox and WebKit.

## Performance testing

Measure a production build with recorded conditions:

- cold-load transfer and time to interactive;
- frame times during long slides, particles and chapter transitions;
- solver and validator median, p95 and maximum time;
- heap trend over repeated level cycles and a 30-minute session;
- CPU behaviour while paused and hidden;
- atlas and total asset sizes;
- input latency under representative load.

Frame-rate claims require measurements, not visual impression.

## Manual versus emulated coverage

Playwright mobile projects are browser/device emulation, not physical-device proof. If no real device is available, the final report states that limitation. At least one manual desktop browser session is mandatory; a manual phone session is strongly preferred before public release.

## Defect severity

- Critical: data loss, inability to start/finish, invalid released puzzle, security/privacy failure or public deployment failure.
- High: corrupted gameplay state, frequent crash, unusable supported layout, missing production asset or major progression/audio failure.
- Medium: noticeable visual defect, confusing feedback, uncommon lifecycle issue or material balance problem.
- Low: cosmetic imperfection with a clear workaround or no gameplay impact.

Release requires zero open critical and high defects.
