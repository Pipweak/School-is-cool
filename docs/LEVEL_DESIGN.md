# Level Design Specification

## Objective

The campaign must teach the player to predict stopping positions, recognize useful obstacles and discover efficient routes without relying on lengthy text. A good puzzle produces at least one moment of revised understanding and avoids both blind trial-and-error and obvious one-line execution.

## Campaign structure

[Act I](CAMPAGNE.md) has 76 fixed levels. Each chapter moves from discovery to independent use, misdirection, recovery and synthesis. Its last puzzle has the chapter's highest weighted score. Act II has 74 fixed two-board journeys. Levels 151–224 remain design targets for Act III.

## Release mechanics

### Ice and solid blockers

Mika slides in a cardinal direction until the next step would leave the board, hit a blocker, or enter the school goal. The final valid cell becomes the next decision state. A direction that produces no displacement is invalid and costs no move.

Blockers include rocks, trees, fences, snowmen and buildings. Their art varies, but their gameplay silhouette and collision footprint remain unambiguous.

### Packed-snow stop tiles

Entering packed snow ends the current slide on that tile. The player may then choose a new direction. Snow tiles are static and do not disappear.

Design value: they create intentional mid-board stopping points and make open layouts useful without adding state complexity.

### Wind tiles

Entering a wind tile redirects Mika to the tile's arrow direction without consuming an additional move. Movement continues until another rule stops or redirects it. Immediate cycles are detected by the simulator and invalid level data is rejected.

Design value: they create readable forced sequences and let players reason about direction changes rather than only stopping points.

### Switches and gates

Stopping on or passing through a switch toggles its linked gate group exactly once during that move. Closed gates block; open gates do not. A move may contain multiple distinct switches, processed in traversal order. Level state therefore includes gate bits as well as Mika's position.

Design value: stateful route planning in the fourth chapter. The number of gate groups is capped at two per release level to preserve readability and solver performance.

## Journeys, levels 77–150

Each bus connects two fixed boards. The next start is independent of the first path, so the two shortest paths compose exactly. The player earns bells at school, using the sum of both move counts. On the second board, undo ends at the bus checkpoint. Restarting the leg preserves the first route and running clock. Restarting the trip resets both.

Tunnels keep speed and heading. Banks stop movement, drawbridges change access and rotating bridges change the permitted axis. Errands can require a specific order. A light and a car advance only on accepted moves. The next parking space is marked. The solver includes pickups, switches and traffic phase in addition to position. See [the chapter guide](CAMPAGNE.md) for symbols and milestones.

The build rejects a repeated grid, inaccessible goal, dead end, tied optimum or obstacle whose removal leaves the minimum unchanged. It audits both legs individually and checks the combined difficulty across each chapter. Any future route that carries state across a transfer will need a search over the entire journey.

## Level representation

Each authored puzzle has a stable key, French and English titles, an expected minimum, ASCII rows and an optional bilingual tip. The chapter catalogue determines display numbers. Lessons reference the stable key and identify a target symbol. Replacing the layout requires a new key so old scores stay associated with their original puzzle.

The build recomputes the optimum, checks the number of shortest routes and verifies a replay.

## Shared simulation rule

Gameplay, solver, hints, undo tests and validation must call the same pure transition function:

```text
simulateMove(level, state, direction) -> MoveResult
```

`MoveResult` contains the resulting state, traversed cells, triggered events, stop reason and whether the goal was reached. Rendering may consume the traversal path but may not recalculate collisions.

## Solver

Breadth-first search is the reference solver because every player input has equal cost. Search state is `(position, gateBits, otherApprovedState)`. Direction order is fixed for deterministic results.

The solver must:

- prove solvability;
- return an optimal route;
- report minimum moves;
- solve from any valid current state;
- support the three hint strengths;
- enumerate reachable decision states;
- identify loops and unreachable goal states;
- expose bounded diagnostics for level authoring;
- enforce time and explored-state limits with explicit failure, never an assumed solution.

An independent replay validator executes returned directions against the transition function and verifies the final state reaches the goal.

## Difficulty model

Grid size and obstacle count are descriptive, not difficulty ratings. Each level receives a profile using:

- optimal move count;
- reachable decision-state count;
- average and maximum legal branching factor;
- number of meaningful choices on an optimal route;
- number of tempting non-optimal first moves;
- recoverable versus restart-inducing mistakes;
- solution convergence: how quickly alternate routes rejoin;
- number and order of mechanic interactions;
- state changes caused by switches;
- visual parsing load.

Difficulty is assigned after playtesting; the numeric profile informs the decision but does not replace human judgment.

## Campaign checks

The build runs `tools/campaign.ts` against the same movement rules as the player. The [pacing model](../v2/tools/difficulty.ts) adds minimum slides, half the number of recoverable alternatives, a discovery cost and two points for a wind turn into snow on the same slide. Discovery weights are 2 for snow, 3 for wind, 4 for a switch and 3 for a second pair. Each fades over four encounters. [The campaign guide](CAMPAGNE.md) lists the planned breaks, limits on score changes and playtest questions.

| Levels | Minimum slides | Decisions | Alternatives | New skill |
| --- | --- | --- | --- | --- |
| 1–16 | 2–8 | 1–8 | 1–10 | Stop against an obstacle, then line up with the school |
| 17–34 | 5–11 | 4–10 | 5–15 | Turn on snow and connect several landings |
| 35–54 | 7–15 | 6–11 | 8–18 | Chain gusts from 41 and land on snow after a turn from 47 |
| 55–76 | 9–20 | 7–18 | 10–26 | Use a reclosed gate as a stop from 61 and coordinate two switches from 66 |

A decision is a step on the unique optimal route with at least one recoverable wrong turn. Alternatives count distinct wrong landings at each step, including gate state. The audit excludes blocked commands, duplicate landings and returns to earlier states on the route. Each alternative has a positive cost even after an optimal recovery. These counts measure opportunities for error. Human playtesting is still needed to assess how visible a solution is.

The audit replaces each obstacle with ice in isolation and solves the resulting puzzle. Removing a tile must change the shortest length or make the school unreachable. A different route of the same length is insufficient. Snow must provide a perpendicular departure and wind must turn the slide through 90 degrees with actual travel after the turn. Each switch must be necessary for victory. Removing a gate or its entire pair must expose a shorter route. The optimal replay must activate the switch and pass through its gate.

Run `npm run audit:levels` in `v2` for the curve. Append `-- 61` for the board, solution, counterfactuals and cost of each alternative. Positions use one-based columns and rows. The audit runs during authoring and CI and adds no search to normal play.

## Quality filters

A release puzzle is rejected when it:

- is unsolvable;
- can be solved in one move outside the opening tutorial;
- has only forced moves for most of its route without an intentional teaching purpose;
- contains unused interactive mechanics or irrelevant large empty regions;
- depends on an ambiguous visual interpretation;
- requires guessing an off-screen consequence;
- has a dominant route longer than necessary only because of board size;
- contains a wind cycle or invalid switch relationship;
- becomes impossible after a reasonable move without communicating the need to restart;
- duplicates the strategic structure of a nearby level.

## Undo, restart and hints

Undo snapshots the complete logical state before each successful move. Animation state and particle state are never part of the snapshot. Undo during movement requests a safe rollback after the current presentation is cancelled; it cannot partially revert a traversal.

Restart resets to the canonical initial state and clears active hints and input buffers. Hints are recalculated from the current state after every move or undo.

## Internal procedural tools

Phase 2 may include a seeded level candidate generator for designer support and solver stress testing. Generated candidates are never shown directly to players in release 1.0. They must pass the same validator and then receive human editing and approval before entering the campaign.

This preserves the original project's procedural spirit without allowing algorithmic quantity to dilute puzzle quality.

## Playtest protocol

Each level should be observed with at least these player profiles when feasible:

- first-time puzzle player;
- comfortable casual player;
- optimization-focused player.

Record first completion moves, restarts, hint usage, confusion points, time to first meaningful input and whether the player can explain the key idea afterward. No analytics are collected from the public game; playtest records are development artefacts only.
