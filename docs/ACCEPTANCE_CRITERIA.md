# Acceptance Criteria

## Release decision

School is Cool V2 is release-ready only when every mandatory criterion below has evidence. “Not tested” is not equivalent to “passed.” Any exception must appear in the final report and receive explicit owner acceptance.

## Product and content

- [ ] V2 presents the approved winter-town identity and Mika mascot consistently.
- [ ] All 76 Act I levels are present, ordered and completable.
- [ ] Each of the 74 Act II journeys has a bus checkpoint and a school finish. Completing the full campaign optimally earns 450 bells.
- [ ] The bus preserves the move count across a reload and freezes the clock during travel. A leg restart and a full restart have distinct effects.
- [ ] Swiping is the only way to move by touch. The board fills the available width at 320 × 568 and stays clear of the controls after rotation.
- [ ] Every released level is solver-verified and has a replayed optimal solution.
- [ ] All eight chapters introduce mechanics progressively without a text-heavy tutorial.
- [ ] Completion, best moves and one/two/three-bell rewards behave as specified.
- [ ] The full campaign can be completed from a clean save.
- [ ] No public procedural puzzle can bypass validation.
- [ ] No temporary art, debug labels or placeholder audio remains.

## Gameplay

- [ ] One authoritative transition function drives gameplay, solver, hints and tests.
- [ ] Movement is deterministic and frame-rate independent.
- [ ] Ice, blockers, goals, snow stops, wind, switches and gates match the approved rules.
- [ ] Undo restores the complete logical state.
- [ ] Restart returns to the start of the current leg. Restart trip returns to the initial board.
- [ ] Hints solve from the current state.
- [ ] Buffered input cannot move Mika after victory or across a pause/scene transition.
- [ ] Rapid, repeated and simultaneous input cannot corrupt state.

## Presentation

- [ ] Mika has the approved required animation set.
- [ ] Short and long slides have coherent distance-aware timing.
- [ ] Interactive elements are identifiable in still images and reduced-motion mode.
- [ ] Pixel art remains sharp at supported viewport sizes and high DPI.
- [ ] Particles, camera feedback and animation do not obscure puzzle information.
- [ ] Every required screen has received human visual review.
- [ ] Audio includes music, ambience, movement, impacts, UI and victory feedback.
- [ ] Audio starts only after user interaction and stops cleanly with lifecycle changes.

## UX and accessibility

- [ ] All required flows exist: title, menu, map, gameplay, pause/settings, result, ending and credits.
- [ ] French and English are complete with no clipped or missing strings.
- [ ] Keyboard arrows, WASD, ZQSD and swipe work.
- [ ] Menus are keyboard operable with visible focus.
- [ ] Reduced motion, volume buses, mute, effect feedback and vibration preferences work and persist.
- [ ] Important state is never communicated by colour alone.
- [ ] Desktop, mobile portrait and mobile landscape layouts remain playable.
- [ ] Browser page scrolling is blocked only when appropriate.

## Persistence

- [ ] Progress, best scores and settings persist after reload.
- [ ] Save data is versioned and validated.
- [ ] Corrupted or unavailable storage falls back safely without preventing play.
- [ ] Reset progression and reset settings are distinct, confirmed operations.
- [ ] The game stores no personal data and sends no telemetry.

## Engineering

- [ ] A clean checkout supports the documented install, dev, test, build and preview commands.
- [ ] Type checking, linting, unit tests and the production build pass.
- [ ] Core branch coverage is at least 95%; overall branch/statement coverage is at least 85%.
- [ ] Playwright critical journeys pass on supported Chromium, Firefox and WebKit test projects.
- [ ] Automated runs report no unexpected console errors, page errors, unhandled rejections or missing assets.
- [ ] Level validation runs in CI and fails the build on invalid content.
- [ ] Dependencies and third-party assets have recorded licences.
- [ ] No secrets, machine-specific files or generated build output are committed.

## Performance

- [ ] Normal gameplay sustains the 60 FPS target under documented representative conditions.
- [ ] Initial compressed transfer is below 8 MB unless an explicitly approved exception exists.
- [ ] Controlled cold-load interactive time meets the 3-second fast-4G target or has documented evidence explaining the exception.
- [ ] Shipped-level hint p95 is below 16 ms on the reference development environment.
- [ ] All shipped levels validate in under 1 second in the reference Node environment.
- [ ] Ten repeated level cycles show no sustained heap increase above the 10 MB budget after collection.
- [ ] Paused and hidden states perform no continuous nonessential animation work.

## Deployment and preservation

- [ ] Original V1 is available at `/v1/` and retains its original functionality.
- [ ] V2 is published at the GitHub Pages project root, or at an explicitly approved replacement host if Pages fails a verified requirement.
- [ ] Direct asset paths work under the `/School-is-cool/` project base.
- [ ] The deploy workflow publishes only after the approved release process.
- [ ] The public deployment receives a post-deploy smoke test.
- [ ] Main history is not rewritten and no force-push is used.
- [ ] The production build remains portable to a conventional static host without gameplay code changes.

## Final evidence package

- [ ] Feature and architecture summary.
- [ ] Actual screenshots from the production build.
- [ ] Test commands and exact results.
- [ ] Performance conditions and measurements.
- [ ] Asset inventory and licences.
- [ ] Known limitations and unverified environments.
- [ ] Clean-checkout instructions.
- [ ] Public URL after authorized deployment.
