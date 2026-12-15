# V1 Discovery and Repository Analysis

## Repository snapshot

The original repository is a seven-commit proof of concept whose playable implementation is contained in a single `index.html` file of roughly 31 KB. It has no package manifest, automated tests, build process, README, continuous integration, asset directory or licence inventory. An `.idea/` directory is committed.

The current implementation is still valuable as a behavioural reference. V2 should preserve it under `v1/` and use Git history rather than attempting an in-place refactor.

Source reviewed:

- [Repository](https://github.com/Pipweak/School-is-cool)
- [Current implementation](https://github.com/Pipweak/School-is-cool/blob/main/index.html)
- [Commit history](https://github.com/Pipweak/School-is-cool/commits/main)

## Existing game

V1 offers three randomly generated board sizes:

| Label | Grid | Obstacles |
| --- | ---: | ---: |
| Easy | 10×10 | 15 |
| Medium | 15×15 | 35 |
| Hard | 20×20 | 60 |

The player begins on the left edge and the school appears on the right edge. Arrow keys or four-direction swipes start a slide. Boundaries and randomly placed tree obstacles stop movement; entering the school ends the slide and wins. Successful moves increment a counter.

The implementation includes:

- dynamic table-based board rendering;
- emoji character, obstacles, home and school;
- keyboard and touch input;
- a one-command input buffer;
- random obstacle placement;
- breadth-first solvability checking;
- breadth-first path display;
- basic victory and difficulty flows;
- responsive cell-size recalculation.

## Strengths to preserve

- The forced-slide rule is immediately understandable.
- Obstacles function as tools as well as constraints.
- Discrete tile states are suitable for deterministic simulation and solving.
- Sessions are short and appropriate for browsers and phones.
- The prototype already demonstrates solver, generation, keyboard and swipe feasibility.
- The move counter naturally supports optimization and replay.

## Technical limitations

- CSS, DOM construction, gameplay rules, solver, generation and UI share one global script.
- Mutable globals own all state.
- Movement logic is repeated between play, validation and solution search.
- Rendering and logical timing are coupled through `setTimeout` and `setInterval`.
- There is no type system, module boundary, schema or explicit application state machine.
- There are no tests for rules, lifecycle, mobile input or save behaviour.
- The DOM table grows to hundreds of cells and is treated as both model and renderer.
- The project has no dependency, build, release or asset-management discipline.

## Correctness and lifecycle risks

- After 100 generation attempts, V1 creates a reduced-obstacle board without validating the replacement. An unsolvable puzzle can reach the player.
- The 100-attempt boundary can replace a valid final attempt because the fallback checks the attempt count rather than the final validation result.
- Generation uses unseeded global randomness, so failures cannot be reproduced.
- The gameplay goal stops movement immediately, while path search generally slides until a blocker or boundary. These rule implementations can disagree in some states.
- If solution search returns no path, keyboard controls remain removed and the solution lock remains active.
- Regenerating while a solution animation is active can also leave keyboard controls disabled.
- A buffered movement can start as Mika reaches the goal before victory fully owns the state.
- The solution display temporarily shares and replaces player DOM/state, making interruption fragile.
- Resizing during a DOM transform can invalidate the measured animation delta.

These findings are design inputs, not a request to patch V1. V2 removes the causes through one pure transition function and explicit command states.

## Gameplay limitations

- Difficulty is equated with grid size and obstacle count.
- There is no measurement of optimal moves, branching, false paths or meaningful decisions.
- Random layouts can be trivial, repetitive, visually noisy or strategically empty.
- There is no handcrafted tutorial or controlled difficulty curve.
- Only arrow keys and swipe are supported.
- There is no undo, save, record, progressive hint or accessible settings flow.
- Fixed 250 ms travel makes long slides appear unnaturally fast relative to short ones.
- Emoji and web gradients do not form a coherent production art direction.
- Mika has no unique identity, animation or audio feedback.

## Opportunity

V2 should treat V1 as proof that the rule is fun, not as an architecture to extend. The opportunity is to combine a pure tested puzzle engine with authored level design, strong character animation, compact readable boards and a polished winter journey.

