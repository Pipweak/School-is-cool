# Game Design Document

## Product promise

**School is Cool** is a compact, charming puzzle adventure about Mika, a student trying to reach school after an overnight freeze turns an ordinary winter morning into a ridiculous sliding journey.

One input starts a slide. Mika continues until the school, a boundary or a gameplay obstacle stops or redirects the movement. Each level asks the player to read the environment, predict several stops and find an elegant route. The game is understandable in seconds, satisfying in short sessions and deep enough to reward replay.

The target feeling is: **“I see it now — one more level.”**

## Audience and positioning

- Primary audience: general players aged roughly 8 and above.
- Secondary audience: puzzle enthusiasts who enjoy optimal solutions.
- Session length: 2–10 minutes, with levels commonly lasting 30 seconds to 3 minutes.
- Tone: cosy, funny, clever and encouraging; never punitive.
- Business model: free, no advertising, no purchases, no account and no telemetry.
- Platform: modern desktop and mobile browsers through GitHub Pages.

## Creative setting

The game takes place in a fictional Japanese-inspired winter town rather than a literal recreation of a real location. The route moves from Mika's home through residential lanes, a riverside park and a small town centre to the school grounds.

Environmental storytelling replaces exposition. Warm windows, neighbours clearing snow, small animals and changing morning light make progress feel like a journey. Magical events remain ambiguous and playful rather than defining a fantasy lore.

## Player character

Mika is an expressive, gender-neutral young student with:

- a navy winter coat;
- a warm amber hat;
- a teal backpack;
- a long coral-red scarf that communicates direction and speed;
- determined but comedic reactions to uncontrolled sliding.

Mika is a visual mascot, not a dialogue-heavy protagonist. Personality comes from posture, anticipation, scarf motion, impacts, relief and celebration.

## Core design pillars

### Read in one glance

Interactive objects must have unique silhouettes and consistent colours. Decorative objects may enrich the scene but never resemble blockers, goals or traversable tiles.

### Every move feels good

Movement is logically instantaneous and deterministic but presented with responsive anticipation, distance-aware travel, ice particles, scarf motion, an impact response and clean audio feedback. Presentation never changes the result of the simulation.

### Small boards, meaningful decisions

Difficulty comes from route structure, not large grids or visual noise. Most boards use 6×6 to 9×9 playable cells.

### Completion is welcoming; mastery is optional

Reaching school always counts. Optimal routes, personal records and challenge marks reward replay without blocking progression.

### Handcrafted first

The release campaign is authored and validated by hand with solver assistance. Procedural generation remains an internal tool and a future public mode unless the vertical slice proves it consistently produces authored-quality puzzles.

## Core loop

1. Read the board and identify likely stopping positions.
2. Choose one of four cardinal directions.
3. Watch Mika slide to the deterministic destination.
4. Re-evaluate from the new position.
5. Reach school, review the route and optionally retry for a better result.

Invalid inputs that would not move Mika do not increase the move counter. Inputs during a slide may buffer only the most recent valid direction. Menus, restart and undo use explicit state transitions and cannot race the movement animation.

## Campaign

[Act I](CAMPAGNE.md) contains **76 fixed puzzles** in four village districts of 16, 18, 20 and 22 levels. Each chapter has its own environment, music variation and primary puzzle concept. Act II adds 74 two-board journeys across four chapters. Reach the bus, then get to school. Both legs share a clock and a score. The second leg begins at a checkpoint, with a separate full-trip restart available from pause.

| Chapter | Setting | Focus |
| --- | --- | --- |
| 1. First Frost | Home and residential lanes | Pure sliding, blockers, prediction and efficient routes. |
| 2. Snowy Shortcut | Park and footpaths | Packed-snow stop tiles and mixed surfaces. |
| 3. River Wind | Frozen canal and riverside | Directional wind tiles and route redirection. |
| 4. Final Bell | Town centre and school grounds | Switches, gates and combinations of prior mechanics. |

Contextual bubbles appear at levels 1, 17, 35, 41, 47, 55, 61 and 66. The Game tab offers tutorial replay. Video, Audio and Other separate display settings, sound controls and resets.

## Progression and scoring

- Completing a level unlocks the next connected level.
- Each completed level records the player's best move count.
- Up to three **school bells** are awarded:
  - one bell for completion;
  - two bells for completing within `optimal + 2` moves;
  - three bells for an optimal solution.
- The optimal target appears after the first completion so discovery does not feel like an exam.
- Undo restores the complete previous state and removes the undone move from the active count.
- Restart has no penalty.
- Hints do not invalidate completion or rewards. The game values learning over punishment.
- The timer counts active play. The school bell rings once after ten seconds per optimal slide, with a 30-second minimum. Play continues without penalty. Pausing or leaving the page preserves elapsed time, and restarting resets the attempt. The timer can be hidden in settings. Results show the elapsed time and personal best. Only moves determine the rating.

## Hint system

Hints escalate only when requested:

1. Mika looks toward a useful direction.
2. The next useful stopping position is highlighted.
3. The next move is demonstrated.

The solver calculates hints from the current complete state. It does not simply replay a solution from the level start.

## Screens and flow

Required screens:

- branded loading transition;
- title screen;
- main menu with Continue, New Game, Level Select, Settings and Credits;
- chapter map and level selection;
- gameplay with compact HUD;
- pause/settings overlay;
- level result panel;
- campaign completion scene;
- credits and licences.

The gameplay HUD shows chapter/level, move count, current best and buttons for undo, restart, hint and pause. Mobile buttons meet touch-target guidelines without shrinking the board unnecessarily.

## Controls

Desktop:

- Arrow keys;
- WASD;
- ZQSD;
- `R` restart, `U` or Backspace undo, `H` hint, Escape pause.

Mobile:

- four-direction swipe on the gameplay area as the only touch movement input;
- touch-friendly menus;
- page scrolling suppressed only while a gameplay gesture is active.

Gamepad support is deferred from release 1.0.

## Accessibility and comfort

- French and English selectable at any time.
- Automatic first-run language suggestion without locking the choice.
- Keyboard-operable DOM menus with visible focus.
- Reduced-motion mode: removes anticipation overshoot, camera impulses and nonessential particles.
- Separate toggles for screen feedback and mobile vibration.
- Shape and silhouette cues in addition to colour.
- Master, music and effects volume controls plus mute.
- Pause on lost visibility; safe resume without consuming input.
- No flashing patterns and no essential information conveyed only through animation.

## Release scope exclusions

Release 1.0 does not include accounts, cloud saves, online rankings, advertisements, purchases, daily puzzles, a public infinite mode, a level editor, multiplayer, achievements, unlockable characters, cosmetic shops or gamepad support.

These exclusions protect the quality of the campaign and vertical slice. They may be reconsidered after release evidence, not during initial production.
